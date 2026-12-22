#!/usr/bin/env python3
"""Pre-render ```mermaid``` blocks in a markdown file into SVG (or PNG sidecar).

Modes:
  svg          — replace mermaid blocks with ![](abs-path.svg), for PDF/HTML.
  png-sidecar  — additionally render PNG next to each SVG (for DOCX fallback).
                 Does NOT change the markdown; images referenced by naming
                 convention (diagram-NN.png next to diagram-NN.svg).

Usage:
  prerender-mermaid.py <path-to-md> [svg|png-sidecar]
"""
import os
import re
import subprocess
import sys
from pathlib import Path

def main():
    if len(sys.argv) < 2 or len(sys.argv) > 3:
        print("usage: prerender-mermaid.py <path-to-md> [svg|png-sidecar]", file=sys.stderr)
        sys.exit(1)

    md_path = Path(sys.argv[1]).resolve()
    mode = sys.argv[2] if len(sys.argv) == 3 else "svg"

    if mode not in ("svg", "png-sidecar"):
        print(f"unknown mode: {mode}", file=sys.stderr)
        sys.exit(1)

    if not md_path.exists():
        print(f"missing: {md_path}", file=sys.stderr)
        sys.exit(1)

    work_dir = md_path.parent
    img_dir = work_dir / "diagrams"
    img_dir.mkdir(exist_ok=True)

    # Mermaid config: htmlLabels + loose security → tolerate <b>, @scoped/labels.
    # useMaxWidth: false → svg gets natural size, CSS scales.
    config = work_dir / ".mmdc-config.json"
    config.write_text(
        '{"theme":"default","securityLevel":"loose",'
        '"flowchart":{"htmlLabels":true,"useMaxWidth":false},'
        '"themeVariables":{"fontFamily":"IBM Plex Sans, Helvetica, Arial, sans-serif","fontSize":"15px"}}'
    )
    # Puppeteer args for headless Chrome inside mmdc.
    puppeteer_cfg = work_dir / ".puppeteer-config.json"
    puppeteer_cfg.write_text('{"args":["--no-sandbox","--disable-setuid-sandbox"]}')

    text = md_path.read_text()
    pattern = re.compile(r"```mermaid\n(.*?)```", re.DOTALL)
    blocks = list(pattern.finditer(text))
    if not blocks:
        print("no mermaid blocks found")
        return

    print(f"found {len(blocks)} mermaid blocks (mode: {mode})")

    replacements = []
    for idx, m in enumerate(blocks, start=1):
        code = m.group(1)
        src = img_dir / f"diagram-{idx:02d}.mmd"
        src.write_text(code)

        if mode == "svg":
            out = img_dir / f"diagram-{idx:02d}.svg"
            print(f"  [{idx:02d}] → {out.name}", flush=True)
            _run_mmdc(src, out, config, puppeteer_cfg)
            replacements.append((m.span(), f"![diagram {idx}]({out})"))

        elif mode == "png-sidecar":
            out = img_dir / f"diagram-{idx:02d}.png"
            # only render if missing
            if out.exists() and out.stat().st_mtime > src.stat().st_mtime:
                continue
            print(f"  [{idx:02d}] → {out.name}", flush=True)
            _run_mmdc(src, out, config, puppeteer_cfg, extra=["-b", "white", "-w", "1600", "-s", "2"])

    if mode == "svg":
        new_text = text
        for (start, end), rep in reversed(replacements):
            new_text = new_text[:start] + rep + new_text[end:]
        md_path.write_text(new_text)
        print(f"✓ rewrote {md_path.name} with {len(replacements)} image refs")

def _run_mmdc(src, out, config, puppeteer_cfg, extra=None):
    cmd = [
        "mmdc",
        "-i", str(src),
        "-o", str(out),
        "-c", str(config),
        "-p", str(puppeteer_cfg),
        "-b", "white",
    ]
    if extra:
        cmd.extend(extra)
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"  ERR rendering {src.name}:", file=sys.stderr)
        print(result.stderr, file=sys.stderr)
        sys.exit(2)

if __name__ == "__main__":
    main()

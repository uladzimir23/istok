#!/usr/bin/env python3
"""
upload-photos-to-pb.py

Загружает фото из «для вовы» напрямую в PocketBase (photos-поле products).
После загрузки — git push пустого коммита, чтобы CI пересобрал Docker-образ
(export.ts потянет фото из PB и зальёт в static export).

Использование (из корня репо):
  python3 apps/site/scripts/upload-photos-to-pb.py           # dry-run
  python3 apps/site/scripts/upload-photos-to-pb.py --apply   # загрузить в PB
  python3 apps/site/scripts/upload-photos-to-pb.py --apply --push  # + rebuild
"""

import argparse
import subprocess
import sys
from pathlib import Path

import requests

# ── Конфиг ───────────────────────────────────────────────────────────────────

PB_URL        = "https://admin.istokmebel.by"
PB_EMAIL      = "editor@istokmebel.by"
PB_PASS       = "BozmJ9jUsejZ7uMyGX"
PB_AUTH_PATH  = "/api/collections/editors/auth-with-password"

REPO_ROOT  = Path(__file__).resolve().parent.parent.parent.parent
SOURCE_DIR = Path.home() / "Downloads" / "для вовы"

# ── Маппинг: папка → slug ─────────────────────────────────────────────────────
# Пропущены: комод массив сосны (komod), тумба массив сосны (tumba),
#            шкаф массив сосны (shkaf) — уже есть реальные фото в PB.
# shkaf-4dv-2yash — фото не прислано.

FOLDER_TO_SLUG: dict[str, str] = {
    "комод 1дв 4ящ корпус":   "s-dvercey-i-4-yaschikami",
    "комод 4ящ корпус":       "s-4-yaschikami",
    "тумба тв корпус":        "tumba-tv",
    "полка 1-1 корпус":       "polka-1-1",
    "полка 1-2 корпус":       "polka-1-2",
    "стеллаж 1д корпус":      "s-maloy-dvercey",
    "стеллаж 1д 2ящ корпус":  "s-dvercey-i-yaschikami",
    "стеллаж 2д корпус":      "s-dvumya-dvercey",
    "стеллаж 1д от корпус":   "stellazh-1d-ot",
    "стеллаж 2 ящ от корпус": "stellazh-2yash-ot",
    "стеллаж массив сосны":   "stellazh-sofi",
    "стол 1д корпус":         "s-dvercey",
    "стол 1д 1ящ корпус":     "s-dvercey-i-yaschikom",
    "стол 3ящ корпус":        "s-3-yaschikami",
    "стол массив сосны":      "stol-sofi",
    "тахта массив сосны":     "takhta",
    "шкаф 1д корпус":         "odnodverny",
    "шкаф 2д корпус":         "dvuhdverny",
    "шкаф 2д 2ящ корпус":     "dvuhdverny-s-2-yaschikami",
    "шкаф 3д 2ящ корпус":     "trehdverny-s-2-yaschikami",
    "шкаф 3д корпус":         "shkaf-3dv",
}

MISSING_SLUGS = ["shkaf-4dv-2yash"]


def get_sorted_jpgs(folder: Path) -> list[Path]:
    return sorted(f for f in folder.iterdir() if f.suffix.lower() == ".jpg")


def pb_auth() -> str:
    r = requests.post(
        f"{PB_URL}{PB_AUTH_PATH}",
        json={"identity": PB_EMAIL, "password": PB_PASS},
        timeout=15,
    )
    r.raise_for_status()
    token = r.json()["token"]
    print(f"  ✓ PB auth OK")
    return token


def pb_get_record_id(token: str, slug: str) -> str | None:
    r = requests.get(
        f"{PB_URL}/api/collections/products/records",
        params={"filter": f"(slug='{slug}')"},
        headers={"Authorization": f"Bearer {token}"},
        timeout=10,
    )
    r.raise_for_status()
    items = r.json().get("items", [])
    return items[0]["id"] if items else None


def pb_upload_photos(token: str, record_id: str, jpgs: list[Path]) -> None:
    files = [("photos", (f.name, f.open("rb"), "image/jpeg")) for f in jpgs]
    # "photos" field: отправляем все файлы — PB заменит существующие на новые
    r = requests.patch(
        f"{PB_URL}/api/collections/products/records/{record_id}",
        headers={"Authorization": f"Bearer {token}"},
        files=files,
        timeout=60,
    )
    for _, (_, fh, _) in files:
        fh.close()
    r.raise_for_status()


def build_plan() -> list[dict]:
    plan = []
    for folder_name, slug in FOLDER_TO_SLUG.items():
        src = SOURCE_DIR / folder_name
        if not src.exists():
            plan.append({"slug": slug, "folder": folder_name, "status": "MISSING_SOURCE"})
            continue
        jpgs = get_sorted_jpgs(src)
        if not jpgs:
            plan.append({"slug": slug, "folder": folder_name, "status": "NO_JPGS"})
            continue
        plan.append({"slug": slug, "folder": folder_name, "status": "OK", "jpgs": jpgs})
    return plan


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--push",  action="store_true",
                        help="Git empty-commit + push после загрузки (требует --apply)")
    args = parser.parse_args()
    dry_run = not args.apply

    print(f"\n  PB:     {PB_URL}")
    print(f"  Режим:  {'dry-run' if dry_run else 'APPLY — загрузка в PB'}\n")

    if not SOURCE_DIR.exists():
        print(f"  ✗ Папка не найдена: {SOURCE_DIR}"); sys.exit(1)

    plan = build_plan()

    print("── Маппинг ───────────────────────────────────────────────────────")
    for item in plan:
        if item["status"] == "MISSING_SOURCE":
            print(f"  ⚠️  {item['slug']:40s} ← нет папки «{item['folder']}»")
        elif item["status"] == "NO_JPGS":
            print(f"  ⚠️  {item['slug']:40s} ← нет jpg в «{item['folder']}»")
        else:
            print(f"  ✓  {item['slug']:40s} ← {len(item['jpgs'])} фото")
    for s in MISSING_SLUGS:
        print(f"  ✗  {s:40s}  фото не прислано")

    ok = sum(1 for i in plan if i["status"] == "OK")
    print(f"\n  Итого к загрузке: {ok} продуктов\n")

    if dry_run:
        print("  Dry-run. Добавьте --apply для реальной загрузки.")
        return

    # ── Загрузка ──────────────────────────────────────────────────────────────
    token = pb_auth()

    errors: list[str] = []
    for item in plan:
        if item["status"] != "OK":
            continue
        slug = item["slug"]
        record_id = pb_get_record_id(token, slug)
        if not record_id:
            print(f"  ⚠️  {slug}: запись не найдена в PB — пропуск")
            errors.append(slug)
            continue
        try:
            pb_upload_photos(token, record_id, item["jpgs"])
            print(f"  ✓  {slug}: {len(item['jpgs'])} фото загружено")
        except requests.HTTPError as e:
            print(f"  ✗  {slug}: {e.response.status_code} {e.response.text[:120]}")
            errors.append(slug)

    if errors:
        print(f"\n  ✗ Ошибки: {errors}")
        sys.exit(1)

    print(f"\n  ✓ Все {ok} продуктов загружены в PB")

    # ── Git push → CI rebuild ─────────────────────────────────────────────────
    if args.push:
        print("\n── Git push → CI rebuild ─────────────────────────────────────────")
        cmds = [
            ["git", "-C", str(REPO_ROOT), "commit", "--allow-empty",
             "-m", "chore: trigger rebuild — новые фото товаров в PB"],
            ["git", "-C", str(REPO_ROOT), "push"],
        ]
        for cmd in cmds:
            print(f"  $ {' '.join(cmd)}")
            res = subprocess.run(cmd, capture_output=True, text=True)
            if res.stdout: print(res.stdout.rstrip())
            if res.returncode != 0:
                print(f"  ✗ {res.stderr}"); sys.exit(1)
        print("  ✓ CI запущен → export.ts потянет фото из PB → deploy на 89.169.54.11")
    else:
        print("\n  Добавьте --push чтобы тригернуть CI rebuild.")


if __name__ == "__main__":
    main()

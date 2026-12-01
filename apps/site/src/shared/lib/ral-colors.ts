/**
 * RAL Classic → sRGB HEX approximations for screen rendering.
 * Values are perceptual approximations, not colorimetrically exact.
 * Source: RAL GmbH official colour chart + community verified values.
 */
export const RAL_HEX: Record<string, string> = {
  // ── Whites & Creams ──────────────────────────────────────────────────────
  "9003": "#ECECE7", // Signal White
  "9010": "#F4F4F0", // Pure White
  "9016": "#F6F6F6", // Traffic White
  "9001": "#FDF4E3", // Cream
  "1013": "#E6DCC8", // Oyster White
  "1014": "#DFCEAC", // Ivory
  "1015": "#E6D2AE", // Light Ivory

  // ── Yellows & Beiges ─────────────────────────────────────────────────────
  "1001": "#D4B084", // Beige
  "1002": "#CDA434", // Sand Yellow
  "1011": "#A07B40", // Brown Beige
  "1012": "#CDA22B", // Lemon Yellow

  // ── Greys ────────────────────────────────────────────────────────────────
  "7004": "#9B9B9B", // Signal Grey
  "7016": "#383E42", // Anthracite Grey
  "7021": "#2F3234", // Black Grey
  "7022": "#34302B", // Umbra Grey
  "7035": "#CBD0CD", // Light Grey
  "7036": "#9A9898", // Platinum Grey
  "7037": "#7C8080", // Dusty Grey
  "7040": "#9BA3A6", // Window Grey
  "7042": "#8E9496", // Traffic Grey A
  "7044": "#B2B59B", // Silk Grey
  "7045": "#909394", // Telegrey 1
  "7046": "#7F8688", // Telegrey 2
  "7047": "#C2C3C4", // Telegrey 4
  "7048": "#7B7971", // Pearl Mouse Grey

  // ── Blues ─────────────────────────────────────────────────────────────────
  "5002": "#003386", // Ultramarine Blue
  "5003": "#1A3A5C", // Sapphire Blue
  "5005": "#005387", // Signal Blue
  "5015": "#2271B3", // Sky Blue
  "5024": "#5B8DB8", // Pastel Blue

  // ── Greens ───────────────────────────────────────────────────────────────
  "6002": "#2D5A27", // Leaf Green
  "6005": "#1F402B", // Moss Green
  "6011": "#5D7052", // Reseda Green
  "6019": "#BDD6B7", // Pastel Green

  // ── Browns ───────────────────────────────────────────────────────────────
  "8001": "#9C6B30", // Ochre Brown
  "8003": "#7A4A26", // Clay Brown
  "8011": "#4E2E12", // Nut Brown
  "8014": "#382511", // Sepia Brown
  "8017": "#442F22", // Chocolate Brown
  "8019": "#3D3635", // Grey Brown
  "8022": "#1A1718", // Black Brown

  // ── Blacks ───────────────────────────────────────────────────────────────
  "9004": "#1C1C1A", // Signal Black
  "9005": "#0E0E10", // Jet Black
  "9011": "#1D1E20", // Graphite Black
};

/** Returns the sRGB hex string for a RAL code, or undefined if unknown. */
export function ralToHex(ral: string | number): string | undefined {
  const code = String(ral).replace(/^RAL\s*/i, "").trim();
  return RAL_HEX[code];
}

/**
 * Returns hex for a RAL code with a fallback.
 * Useful when you need a guaranteed value for rendering.
 */
export function ralToHexOrFallback(ral: string | number, fallback = "#CCCCCC"): string {
  return ralToHex(ral) ?? fallback;
}

/** The 6 standard RAL colours offered in the SoFI bedroom series. */
export const SOFI_STANDARD_RALS = [
  { ral: "9010", name: "RAL 9010",  hex: RAL_HEX["9010"] },
  { ral: "1013", name: "RAL 1013",  hex: RAL_HEX["1013"] },
  { ral: "7035", name: "RAL 7035",  hex: RAL_HEX["7035"] },
  { ral: "7036", name: "RAL 7036",  hex: RAL_HEX["7036"] },
  { ral: "7047", name: "RAL 7047",  hex: RAL_HEX["7047"] },
  { ral: "7022", name: "RAL 7022",  hex: RAL_HEX["7022"] },
] as const;

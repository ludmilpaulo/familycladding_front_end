export const TITLE_MAP: Record<string, string> = {
  tilling: "Tiling",
  tiling: "Tiling",
  "dry pack": "Dry pack",
  timber: "Timber",
  stone: "Stone",
  slate: "Slate",
  bricks: "Brick",
  brick: "Brick",
};

export function displayServiceTitle(title?: string) {
  const key = (title || "").trim().toLowerCase();
  return TITLE_MAP[key] || (title ? title.charAt(0).toUpperCase() + title.slice(1) : "Service");
}

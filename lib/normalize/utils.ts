/**
 * Figma の color オブジェクト → CSS hex 文字列に変換
 * Figma color: { r: 0-1, g: 0-1, b: 0-1, a?: 0-1 }
 *
 * alpha が 1 の場合は #RRGGBB、それ以外は #RRGGBBaa を返す
 */
export function figmaColorToHex(
  color: any,
  opacity: number | undefined = 1
): string {
  if (!color) return "#000000";

  const r = Math.round((color.r ?? 0) * 255);
  const g = Math.round((color.g ?? 0) * 255);
  const b = Math.round((color.b ?? 0) * 255);
  const a = opacity ?? color.a ?? 1;

  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;

  if (a >= 1) return hex;
  return `${hex}${toHex(Math.round(a * 255))}`;
}

function toHex(n: number): string {
  return n.toString(16).padStart(2, "0");
}
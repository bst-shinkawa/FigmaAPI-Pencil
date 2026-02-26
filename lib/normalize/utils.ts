/**
 * Figma の color オブジェクト → CSS の rgba() 文字列に変換
 * Figma color: { r: 0-1, g: 0-1, b: 0-1, a?: 0-1 }
 */
export function figmaColorToRgba(
  color: any,
  opacity: number | undefined = 1
): string {
  if (!color) return "rgba(0,0,0,1)";

  const r = Math.round((color.r ?? 0) * 255);
  const g = Math.round((color.g ?? 0) * 255);
  const b = Math.round((color.b ?? 0) * 255);
  const a = opacity ?? color.a ?? 1;

  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/**
 * Figma effects → NormalizedShadow[]
 * DROP_SHADOW / INNER_SHADOW のみ抽出
 */
export function normalizeShadow(effects: any[]): any[] | null {
  if (!effects) return null;

  const shadows = effects
    .filter(
      (e) => e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW"
    )
    .map((e) => ({
      color: figmaColorToRgba(e.color, e.color?.a),
      offsetX: e.offset?.x ?? 0,
      offsetY: e.offset?.y ?? 0,
      blur: e.radius ?? 0,
      spread: e.spread ?? 0
    }));

  return shadows.length > 0 ? shadows : null;
}
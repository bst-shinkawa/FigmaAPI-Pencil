import { NormalizedStyle, NormalizedShadow, NormalizedStroke } from "@/lib/types/normalized";
import { figmaColorToHex } from "./utils";

/**
 * スタイル（色・影・角丸・フォントなど）を正規化
 */
export function normalizeStyle(node: any): NormalizedStyle {
  const fill = node.fills?.[0];
  const stroke = node.strokes?.[0];

  return {
    fill: fill && fill.visible !== false
      ? figmaColorToHex(fill.color, fill.opacity)
      : null,
    stroke: normalizeStroke(node),
    strokeWidth: node.strokeWeight ?? null,

    cornerRadius: normalizeCornerRadius(node),

    shadow: normalizeShadow(node.effects),

    opacity: node.opacity ?? 1,
    blendMode: node.blendMode ?? "NORMAL",

    fontFamily: node.style?.fontFamily,
    fontSize: node.style?.fontSize,
    fontWeight: normalizeFontWeight(node.style?.fontWeight),
    lineHeight: normalizeLineHeight(node.style?.lineHeightPx, node.style?.lineHeightPercentFontSize),
    letterSpacing: node.style?.letterSpacing,

    imageRef: extractImageRef(node)
  };
}

/**
 * stroke をオブジェクト形式で正規化
 * { align, thickness, fill, cap?, join? }
 */
function normalizeStroke(node: any): NormalizedStroke | null {
  const stroke = node.strokes?.[0];
  if (!stroke || stroke.visible === false) return null;

  const strokeObj: NormalizedStroke = {
    align: (node.strokeAlign ?? "INSIDE").toLowerCase() as NormalizedStroke["align"],
    thickness: node.strokeWeight ?? 1,
  };

  if (stroke.color) {
    strokeObj.fill = figmaColorToHex(stroke.color, stroke.opacity);
  }

  if (node.strokeCap && node.strokeCap !== "NONE") {
    strokeObj.cap = node.strokeCap.toLowerCase();
  }

  if (node.strokeJoin && node.strokeJoin !== "MITER") {
    strokeObj.join = node.strokeJoin.toLowerCase();
  }

  return strokeObj;
}

/**
 * 角丸（単一値 or 4値配列）
 */
function normalizeCornerRadius(node: any): number | number[] | null {
  if (node.cornerRadius !== undefined && typeof node.cornerRadius === "number") {
    return node.cornerRadius;
  }

  if (
    node.rectangleCornerRadii &&
    Array.isArray(node.rectangleCornerRadii) &&
    node.rectangleCornerRadii.length === 4
  ) {
    // Figma: [topLeft, topRight, bottomRight, bottomLeft]
    // Pen: [topLeft, topRight, bottomRight, bottomLeft] — same order
    return node.rectangleCornerRadii;
  }

  return null;
}

/**
 * fontWeight の正規化
 * 数値 → 文字列に変換（400 → "normal", それ以外 → "700" 等）
 */
function normalizeFontWeight(weight: number | undefined): string | undefined {
  if (weight === undefined || weight === null) return undefined;
  if (weight === 400) return "normal";
  return String(weight);
}

/**
 * lineHeight の正規化
 * lineHeightPx → fontSize で割ってライン高比率を算出、
 * または lineHeightPercentFontSize があればそれを使用
 */
function normalizeLineHeight(
  lineHeightPx: number | undefined,
  lineHeightPercent: number | undefined
): number | "auto" | undefined {
  if (lineHeightPercent !== undefined && lineHeightPercent > 0) {
    return Math.round(lineHeightPercent) / 100;
  }
  if (lineHeightPx !== undefined && lineHeightPx > 0) {
    return lineHeightPx;
  }
  return undefined;
}

/**
 * 影（effects）を正規化
 */
function normalizeShadow(effects: any[]): NormalizedShadow[] | null {
  if (!effects) return null;

  const shadows = effects
    .filter(
      (e) => e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW"
    )
    .map((e) => ({
      color: figmaColorToHex(e.color, e.color?.a),
      offsetX: e.offset?.x ?? 0,
      offsetY: e.offset?.y ?? 0,
      blur: e.radius ?? 0,
      spread: e.spread ?? 0
    }));

  return shadows.length > 0 ? shadows : null;
}

/**
 * 画像 fill の imageRef を抽出
 */
function extractImageRef(node: any): string | null {
  // ① 純粋な IMAGE ノード
  if (node.type === "IMAGE") {
    return node.id;
  }

  // ② VECTOR / RECTANGLE / FRAME などに画像 fill がある場合
  const imageFill = node.fills?.find((f: any) => f.type === "IMAGE");
  if (imageFill) {
    return node.id; // fill の imageHash ではなく nodeId を返す
  }

  return null;
}
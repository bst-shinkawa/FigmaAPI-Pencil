import { NormalizedText } from "@/lib/types/normalized";

/**
 * TEXT ノードの正規化
 */
export function normalizeText(node: any): NormalizedText {
  const result: NormalizedText = {
    content: node.characters ?? "",
  };

  // テキスト水平整列
  const hAlign = mapTextAlign(node.style?.textAlignHorizontal);
  if (hAlign && hAlign !== "left") {
    result.align = hAlign;
  }

  // テキスト垂直整列
  const vAlign = mapTextAlignVertical(node.style?.textAlignVertical);
  if (vAlign && vAlign !== "top") {
    result.alignVertical = vAlign;
  }

  // textGrowth: Figma の textAutoResize からマッピング
  const growth = mapTextGrowth(node.textAutoResize);
  if (growth) {
    result.textGrowth = growth;
  }

  return result;
}

/**
 * テキスト水平整列のマッピング
 */
function mapTextAlign(value: string | undefined): NormalizedText["align"] {
  switch (value) {
    case "CENTER":
      return "center";
    case "RIGHT":
      return "right";
    case "JUSTIFIED":
      return "justify";
    default:
      return "left";
  }
}

/**
 * テキスト垂直整列のマッピング
 */
function mapTextAlignVertical(value: string | undefined): NormalizedText["alignVertical"] {
  switch (value) {
    case "CENTER":
      return "middle";
    case "BOTTOM":
      return "bottom";
    default:
      return "top";
  }
}

/**
 * textGrowth のマッピング
 * Figma の textAutoResize:
 *  - "WIDTH_AND_HEIGHT" → テキストに合わせて伸縮 (= 指定なし)
 *  - "HEIGHT" → 幅固定 → "fixed-width"
 *  - "NONE" → 固定サイズ → "fixed-width-height"
 *  - "TRUNCATE" → 固定サイズ → "fixed-width-height"
 */
function mapTextGrowth(value: string | undefined): NormalizedText["textGrowth"] | undefined {
  switch (value) {
    case "HEIGHT":
      return "fixed-width";
    case "NONE":
    case "TRUNCATE":
      return "fixed-width-height";
    default:
      return undefined;
  }
}
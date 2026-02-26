import { NormalizedText } from "@/lib/types/normalized";

/**
 * TEXT ノードの正規化
 */
export function normalizeText(node: any): NormalizedText {
  return {
    content: node.characters ?? "",
    align: mapTextAlign(node.style?.textAlignHorizontal)
  };
}

/**
 * テキスト整列のマッピング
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
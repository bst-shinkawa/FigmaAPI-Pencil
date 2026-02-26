import {
  NormalizedNode,
  NormalizedLayout,
  NormalizedConstraints,
  NormalizedStyle,
  NormalizedText
} from "@/lib/types/normalized";

import { normalizeLayout } from "./layout";
import { normalizeConstraints } from "./constraints";
import { normalizeStyle } from "./style";
import { normalizeText } from "./text";

/**
 * Figma ノード → NormalizedNode（正規化ビュー）
 * 再帰的に children を処理する
 */
export function normalizeFigmaNode(
  node: any,
  commentsMap: Map<string, string[]>
): NormalizedNode {
  return {
    id: node.id,
    type: mapNodeType(node),
    name: node.name ?? "",

    layout: normalizeLayout(node),
    constraints: normalizeConstraints(node),
    style: normalizeStyle(node),

    text: node.type === "TEXT" ? normalizeText(node) : undefined,

    children: (node.children ?? []).map((child: any) =>
      normalizeFigmaNode(child, commentsMap)
    ),

    notes: extractNotes(node, commentsMap),
    componentName: extractComponentName(node)
  };
}

/**
 * Figma の node.type を normalized の type に変換
 */
function mapNodeType(node: any): NormalizedNode["type"] {
  switch (node.type) {
    case "FRAME":
    case "COMPONENT":
      return "frame";

    case "INSTANCE":
      return "component";

    case "GROUP":
      return "group";

    case "TEXT":
      return "text";

    case "VECTOR":
    case "RECTANGLE":
    case "ELLIPSE":
    case "LINE":
      return "vector";

    case "IMAGE":
      return "image";

    default:
      return "frame";
  }
}

/**
 * コメント（Notes）を抽出
 */
function extractNotes(
  node: any,
  commentsMap: Map<string, string[]>
): string | undefined {
  const notes = commentsMap.get(node.id);
  if (!notes || notes.length === 0) return undefined;
  return notes.join("\n");
}

/**
 * コンポーネント名を抽出
 */
function extractComponentName(node: any): string | undefined {
  if (node.type === "INSTANCE") {
    return node.componentName ?? node.name;
  }
  return undefined;
}
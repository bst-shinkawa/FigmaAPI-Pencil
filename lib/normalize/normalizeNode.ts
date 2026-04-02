import {
  NormalizedNode,
} from "@/lib/types/normalized";

import { normalizeLayout } from "./layout";
import { normalizeConstraints } from "./constraints";
import { normalizeStyle } from "./style";
import { normalizeText } from "./text";

/**
 * コンポーネント定義を収集するための Map
 * key: componentId, value: NormalizedNode
 * route.ts 側で reusable コンポーネントとして root に追加する
 */
export const componentDefinitions = new Map<string, NormalizedNode>();

/**
 * Figma ノード → NormalizedNode（正規化ビュー）
 * 再帰的に children を処理する
 *
 * @param node       Figma API のノード
 * @param commentsMap コメント Map
 * @param parentBBox 親の absoluteBoundingBox（相対座標計算用）
 */
export function normalizeFigmaNode(
  node: any,
  commentsMap: Map<string, string[]>,
  parentBBox?: { x: number; y: number }
): NormalizedNode {
  const nodeType = mapNodeType(node);

  // --- bounding box & 相対座標計算 ---
  const bbox =
    node.absoluteBoundingBox ||
    node.absoluteRenderBounds ||
    { x: 0, y: 0, width: 0, height: 0 };

  // 親からの相対座標（小数点維持）
  const relX = parentBBox ? bbox.x - parentBBox.x : (bbox.x || 0);
  const relY = parentBBox ? bbox.y - parentBBox.y : (bbox.y || 0);

  // --- ref (INSTANCE) 処理 ---
  if (nodeType === "ref") {
    return {
      id: shortenId(node.id),
      type: "ref",
      name: node.name ?? "",
      ref: shortenId(node.componentId ?? ""),
      x: relX,
      y: relY,
      layout: normalizeLayout(node),
      constraints: normalizeConstraints(node),
      style: normalizeStyle(node),
      children: []
    };
  }

  // --- icon_font 処理 ---
  if (nodeType === "icon_font") {
    return {
      id: shortenId(node.id),
      type: "icon_font",
      name: node.name ?? "",
      x: relX,
      y: relY,
      width: bbox.width || 0,
      height: bbox.height || 0,
      rotation: node.rotation ?? undefined,
      iconFontName: extractIconName(node),
      iconFontFamily: "lucide",
      layout: normalizeLayout(node),
      constraints: normalizeConstraints(node),
      style: normalizeStyle(node),
      children: []
    };
  }

  // --- 通常のノード ---
  const normalized: NormalizedNode = {
    id: shortenId(node.id),
    type: nodeType,
    name: node.name ?? "",

    // geometry (相対座標)
    x: relX,
    y: relY,
    width: bbox.width || 0,
    height: bbox.height || 0,
    rotation: node.rotation ?? undefined,
    clip: !!node.clipsContent,

    // visibility
    enabled: node.visible === false ? false : undefined,

    // SVG path geometry (for VECTOR etc.)
    geometry: extractGeometry(node),

    // reusable component marker
    reusable: node.type === "COMPONENT" ? true : undefined,

    layout: normalizeLayout(node),
    constraints: normalizeConstraints(node),
    style: normalizeStyle(node),

    text: node.type === "TEXT" ? normalizeText(node) : undefined,

    children: (node.children ?? []).map((child: any) =>
      normalizeFigmaNode(child, commentsMap, bbox)
    ),

    notes: extractNotes(node, commentsMap),
    componentName: extractComponentName(node)
  };

  // COMPONENT ノードを定義として収集
  if (node.type === "COMPONENT") {
    componentDefinitions.set(shortenId(node.id), normalized);
  }

  return normalized;
}

/**
 * Figma の node.type を normalized の type に変換
 */
function mapNodeType(node: any): NormalizedNode["type"] {
  switch (node.type) {
    case "FRAME":
      return "frame";

    case "COMPONENT":
      return "frame"; // COMPONENT は reusable:true 付きの frame として出力

    case "INSTANCE":
      // アイコン系コンポーネントは icon_font にマッピング
      if (isIconComponent(node)) {
        return "icon_font";
      }
      return "ref";

    case "GROUP":
      return "group";

    case "TEXT":
      return "text";

    case "RECTANGLE":
    case "ELLIPSE":
      return "rectangle";

    case "VECTOR":
    case "LINE":
    case "STAR":
    case "REGULAR_POLYGON":
    case "BOOLEAN_OPERATION":
      return "path";

    case "IMAGE":
      return "image";

    default:
      return "frame";
  }
}

/**
 * アイコン系コンポーネントかどうかを判定
 */
function isIconComponent(node: any): boolean {
  const name = (node.name ?? "").toLowerCase();
  // lucide アイコンや一般的なアイコン名パターンをチェック
  if (name.includes("icon") || name.includes("lucide")) return true;
  // 子が 1 つで VECTOR のみの小さいコンポーネント
  if (
    node.children?.length === 1 &&
    node.children[0].type === "VECTOR" &&
    (node.absoluteBoundingBox?.width ?? 100) <= 48 &&
    (node.absoluteBoundingBox?.height ?? 100) <= 48
  ) {
    return true;
  }
  return false;
}

/**
 * アイコン名を抽出
 */
function extractIconName(node: any): string {
  // コンポーネント名からアイコン名を推測
  const name = node.name ?? "";
  return name
    .replace(/^icon[_\-\s]*/i, "")
    .replace(/\s+/g, "-")
    .toLowerCase() || name.toLowerCase();
}

/**
 * VECTOR ノードから SVG パスデータを抽出
 */
function extractGeometry(node: any): string | undefined {
  if (
    node.type !== "VECTOR" &&
    node.type !== "LINE" &&
    node.type !== "STAR" &&
    node.type !== "REGULAR_POLYGON" &&
    node.type !== "BOOLEAN_OPERATION"
  ) {
    return undefined;
  }

  // fillGeometry を優先、なければ strokeGeometry
  const geometryData = node.fillGeometry?.[0] || node.strokeGeometry?.[0];
  if (geometryData?.path) {
    return geometryData.path;
  }

  return undefined;
}

/**
 * Figma の node.id を短縮（"1:2" → "1_2" 形式 or そのまま）
 */
function shortenId(id: string): string {
  // Figma の ID はそのまま使う（Pencil ではランダムっぽい短い ID だが、ユニーク性があればOK）
  return id.replace(/:/g, "_");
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
/**
 * Pencil の .pen ファイル構造
 * 
 * .pen は JSON 形式で、以下の 3 つを含む：
 * - elements: Pencil の UI 要素（normalized から生成）
 * - rawFigma: Figma API の生 JSON（損失ゼロ）
 * - normalized: 正規化済み JSON（AI が扱いやすいビュー）
 * - meta: 変換時の情報
 */

/** Pencil の .pen ファイル構造（正式仕様） */
export type PenFile = {
  format: number;        // 必須
  version: number;       // 必須
  fileId: string;        // 任意だが便利

  rawFigma: any;         // Figma の生データ
  normalized: any;       // 正規化データ

  frames: any[];         // Pencil が UI のルートとして読む
};

/**
 * Pencil の UI 要素
 * 
 * これは Pencil の仕様に合わせて必要最低限の構造にしている。
 * 
 * - type: frame / text / image など
 * - props: CSS に相当するプロパティ
 * - children: 再帰構造
 */
export type PenElement = {
  id: string;
  type: "frame" | "text" | "image" | "vector" | "component" | "group";
  name: string;

  props: Record<string, any>;
  children: PenElement[];
};

/**
 * 変換時のメタ情報
 */
export type PenMeta = {
  generatedAt: string;
  figmaFileId: string;
  version: string;
};
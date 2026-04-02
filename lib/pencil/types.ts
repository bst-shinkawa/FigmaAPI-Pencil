/**
 * Pencil の .pen ファイル構造
 * 
 * .pen は JSON 形式で、version と children を持つ。
 * elements は Pencil の UI 要素（normalized から生成）
 */

/**
 * Pencil (.pen) ファイルの型定義。
 * index.pen 見本に基づいた正確な仕様。
 */
export type PencilNode = {
  id: string;
  type: string;
  name?: string;

  // geometry
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  clip?: boolean;

  // visibility
  enabled?: boolean;

  // layout / flex 向け
  layout?: string;
  gap?: number;
  alignItems?: string;
  justifyContent?: string;

  // style
  fill?: any;
  stroke?: {
    align: string;
    thickness: number;
    fill?: string;
    cap?: string;
    join?: string;
  };
  cornerRadius?: number | number[];
  shadow?: any;
  opacity?: number;
  blendMode?: string;

  // text-specific
  content?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string | number;
  lineHeight?: number | string;
  letterSpacing?: number;
  textAlign?: string;
  textAlignVertical?: string;
  textGrowth?: string;

  // SVG path
  geometry?: string;

  // component ref
  ref?: string;
  reusable?: boolean;

  // icon font
  iconFontName?: string;
  iconFontFamily?: string;

  children?: PencilNode[];
};

export type PenFile = {
  version: string; // e.g. "2.8"
  children: PencilNode[];
  themes?: any;
  variables?: any;
  // any other fields may be present but are optional
};

/**
 * 変換時のメタ情報
 */
export type PenMeta = {
  generatedAt: string;
  figmaFileId: string;
  version: string;
};
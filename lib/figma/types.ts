/**
 * Figma API の型定義（必要な部分のみ）
 * すべてを網羅すると巨大になるため、
 * このプロジェクトで利用するフィールドだけを定義している。
 */

export type FigmaFileResponse = {
  name: string;
  lastModified: string;
  thumbnailUrl: string;
  version: string;
  document: FigmaNode;
  components?: Record<string, FigmaComponent>;
  styles?: Record<string, FigmaStyle>;
};

export type FigmaNode = {
  id: string;
  name: string;
  type: string;

  // Layout
  layoutMode?: "NONE" | "HORIZONTAL" | "VERTICAL";
  itemSpacing?: number;
  paddingTop?: number;
  paddingRight?: number;
  paddingBottom?: number;
  paddingLeft?: number;

  primaryAxisAlignItems?: "MIN" | "CENTER" | "MAX" | "SPACE_BETWEEN";
  counterAxisAlignItems?: "MIN" | "CENTER" | "MAX" | "STRETCH";

  layoutSizingHorizontal?: "HUG" | "FIXED" | "FILL";
  layoutSizingVertical?: "HUG" | "FIXED" | "FILL";

  // Constraints
  constraints?: {
    horizontal?: "LEFT" | "RIGHT" | "LEFT_RIGHT" | "CENTER" | "SCALE";
    vertical?: "TOP" | "BOTTOM" | "TOP_BOTTOM" | "CENTER" | "SCALE";
  };

  // Style
  fills?: FigmaPaint[];
  strokes?: FigmaPaint[];
  strokeWeight?: number;
  cornerRadius?: number;
  rectangleCornerRadii?: number[];
  effects?: FigmaEffect[];
  opacity?: number;
  blendMode?: string;

  // Text
  characters?: string;
  style?: FigmaTextStyle;

  // Image
  imageRef?: string;

  // Component
  componentName?: string;

  // Children
  children?: FigmaNode[];
};

export type FigmaPaint = {
  type: "SOLID" | "IMAGE";
  color?: {
    r: number;
    g: number;
    b: number;
    a?: number;
  };
  opacity?: number;
  imageRef?: string;
};

export type FigmaEffect = {
  type: "DROP_SHADOW" | "INNER_SHADOW" | string;
  color?: {
    r: number;
    g: number;
    b: number;
    a?: number;
  };
  offset?: { x: number; y: number };
  radius?: number;
  spread?: number;
};

export type FigmaTextStyle = {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  lineHeightPx?: number;
  letterSpacing?: number;
  textAlignHorizontal?: "LEFT" | "CENTER" | "RIGHT" | "JUSTIFIED";
};

export type FigmaComponent = {
  key: string;
  name: string;
  description?: string;
};

export type FigmaStyle = {
  key: string;
  name: string;
  styleType: string;
};
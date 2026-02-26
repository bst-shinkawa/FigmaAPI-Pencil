import { NormalizedConstraints } from "@/lib/types/normalized";

/**
 * Figma constraints → NormalizedConstraints
 */
export function normalizeConstraints(node: any): NormalizedConstraints {
  const c = node.constraints ?? {};

  return {
    horizontal: mapHorizontal(c.horizontal),
    vertical: mapVertical(c.vertical)
  };
}

/**
 * horizontal 用
 */
function mapHorizontal(
  value: string | undefined
): NormalizedConstraints["horizontal"] {
  switch (value) {
    case "LEFT":
      return "left";
    case "RIGHT":
      return "right";
    case "LEFT_RIGHT":
      return "stretch";
    case "CENTER":
      return "center";
    case "SCALE":
      return "scale";
    default:
      return "left";
  }
}

/**
 * vertical 用
 */
function mapVertical(
  value: string | undefined
): NormalizedConstraints["vertical"] {
  switch (value) {
    case "TOP":
      return "top";
    case "BOTTOM":
      return "bottom";
    case "TOP_BOTTOM":
      return "stretch";
    case "CENTER":
      return "center";
    case "SCALE":
      return "scale";
    default:
      return "top";
  }
}
import { NormalizedLayout } from "@/lib/types/normalized";

/**
 * AutoLayout の正規化
 */
export function normalizeLayout(node: any): NormalizedLayout {
  const layoutMode = node.layoutMode ?? "NONE";

  return {
    direction:
      layoutMode === "HORIZONTAL"
        ? "horizontal"
        : layoutMode === "VERTICAL"
        ? "vertical"
        : "none",

    gap: node.itemSpacing ?? null,

    padding: {
      top: node.paddingTop ?? 0,
      right: node.paddingRight ?? 0,
      bottom: node.paddingBottom ?? 0,
      left: node.paddingLeft ?? 0
    },

    alignment: mapAlignment(node.counterAxisAlignItems),
    primaryAxisAlign: mapPrimaryAxis(node.primaryAxisAlignItems),

    widthMode: mapSizeMode(node, "width"),
    heightMode: mapSizeMode(node, "height")
  };
}

/**
 * alignment（副軸の整列）
 */
function mapAlignment(value: string | undefined): NormalizedLayout["alignment"] {
  switch (value) {
    case "CENTER":
      return "center";
    case "MAX":
      return "end";
    case "MIN":
      return "start";
    case "STRETCH":
      return "stretch";
    default:
      return "start";
  }
}

/**
 * primaryAxisAlign（主軸の整列）
 */
function mapPrimaryAxis(
  value: string | undefined
): NormalizedLayout["primaryAxisAlign"] {
  switch (value) {
    case "CENTER":
      return "center";
    case "MAX":
      return "end";
    case "SPACE_BETWEEN":
      return "space-between";
    case "MIN":
      return "start";
    default:
      return "start";
  }
}

/**
 * Hug / Fill / Fixed の判定
 */
function mapSizeMode(
  node: any,
  axis: "width" | "height"
): NormalizedLayout["widthMode"] {
  const size = axis === "width" ? node.width : node.height;

  const resizing =
    axis === "width"
      ? node.layoutSizingHorizontal
      : node.layoutSizingVertical;

  // Fill
  if (resizing === "FILL") return "fill";

  // Hug
  if (resizing === "HUG") return "hug";

  // Fixed
  return "fixed";
}
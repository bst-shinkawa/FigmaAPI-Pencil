import { PenFile, PencilNode } from "@/lib/pencil/types";
import { NormalizedNode } from "@/lib/types/normalized";

/**
 * Build a Pencil-compatible .pen file from normalized pages.
 * Receives an array of pages (Figma artboards) that are directly output as root children.
 * This ensures the output format matches what pencil.dev extension expects.
 */
export function buildPen(
  rawFigma: any,
  normalizedPages: NormalizedNode[],
  figmaFileId: string
): PenFile {
  const children = normalizedPages.map(convertNode);

  const file: PenFile = {
    version: "2.8",
    children
  };

  // Optionally inject themes/variables from rawFigma
  if (rawFigma?.styles) {
    file.variables = rawFigma.styles;
  }

  return file;
}

function convertNode(node: NormalizedNode): PencilNode {
  // --- ref ノード (コンポーネントインスタンス参照) ---
  if (node.type === "ref") {
    const refElem: any = {
      id: node.id,
      type: "ref",
      ref: node.ref,
    };
    if (node.x !== undefined) refElem.x = node.x;
    if (node.y !== undefined) refElem.y = node.y;
    return refElem as PencilNode;
  }

  // --- icon_font ノード ---
  if (node.type === "icon_font") {
    const iconElem: any = {
      type: "icon_font",
      id: node.id,
    };
    if (node.x !== undefined) iconElem.x = node.x;
    if (node.y !== undefined) iconElem.y = node.y;
    if (node.rotation !== undefined && node.rotation !== 0) iconElem.rotation = node.rotation;
    if (node.width !== undefined) iconElem.width = node.width;
    if (node.height !== undefined) iconElem.height = node.height;
    if (node.iconFontName) iconElem.iconFontName = node.iconFontName;
    if (node.iconFontFamily) iconElem.iconFontFamily = node.iconFontFamily;
    if (node.style.fill) iconElem.fill = node.style.fill;
    return iconElem as PencilNode;
  }

  const elem: any = {
    type: node.type,
    id: node.id
  };

  // cornerRadius は type の後、id の後に配置（見本に合わせる）
  if (node.style.cornerRadius !== undefined && node.style.cornerRadius !== null) {
    elem.cornerRadius = node.style.cornerRadius;
  }

  if (node.name) elem.name = node.name;
  if (node.x !== undefined) elem.x = node.x;
  if (node.y !== undefined) elem.y = node.y;

  // rotation
  if (node.rotation !== undefined && node.rotation !== 0) elem.rotation = node.rotation;

  // enabled (visibility)
  if (node.enabled === false) elem.enabled = false;

  // reusable component
  if (node.reusable === true) elem.reusable = true;

  // clip
  if (node.clip !== undefined && node.clip !== false) elem.clip = node.clip;

  // geometry (SVG path data)
  if (node.geometry) elem.geometry = node.geometry;

  // width / height
  if (node.width !== undefined) elem.width = node.width;
  if (node.height !== undefined) elem.height = node.height;

  // Fill and stroke
  if (node.style.imageRef) {
    // Image fill
    elem.fill = {
      type: "image",
      enabled: true,
      url: node.style.imageRef,
      mode: "fill"
    };
  } else if (node.style.fill) {
    // Color fill
    elem.fill = node.style.fill;
  }

  // Stroke (object format)
  if (node.style.stroke) {
    elem.stroke = node.style.stroke;
  }

  // Opacity only if not 1
  if (node.style.opacity !== undefined && node.style.opacity !== 1) {
    elem.opacity = node.style.opacity;
  }

  // BlendMode - filter out defaults
  if (node.style.blendMode && node.style.blendMode !== "NORMAL" && node.style.blendMode !== "PASS_THROUGH") {
    elem.blendMode = node.style.blendMode;
  }

  // layout/flex helpers
  if (node.type === "frame") {
    // Always output layout for frames (including "none")
    const dir = node.layout.direction;
    if (dir && dir !== "none") {
      elem.layout = dir;
    } else {
      elem.layout = "none";
    }
  }

  if (node.layout.gap !== null && node.layout.gap !== undefined && node.layout.gap > 0) {
    elem.gap = node.layout.gap;
  }
  if (node.layout.primaryAxisAlign && node.layout.primaryAxisAlign !== "start") {
    elem.justifyContent = node.layout.primaryAxisAlign.replace(/-/g, "_");
  }
  if (node.layout.alignment && node.layout.alignment !== "start") {
    elem.alignItems = node.layout.alignment;
  }

  // Text-specific properties
  if (node.type === "text" && node.text) {
    // textGrowth (before width for text)
    if (node.text.textGrowth) {
      elem.textGrowth = node.text.textGrowth;
      // fixed-width / fixed-width-height text needs width
      if (node.width !== undefined) elem.width = node.width;
      if (node.text.textGrowth === "fixed-width-height" && node.height !== undefined) {
        elem.height = node.height;
      }
    }

    elem.content = node.text.content;

    // lineHeight
    if (node.style.lineHeight !== undefined && node.style.lineHeight !== "auto") {
      elem.lineHeight = node.style.lineHeight;
    }

    // textAlign
    if (node.text.align && node.text.align !== "left") {
      elem.textAlign = node.text.align;
    }

    // textAlignVertical
    if (node.text.alignVertical && node.text.alignVertical !== "top") {
      elem.textAlignVertical = node.text.alignVertical;
    }

    if (node.style.fontFamily) elem.fontFamily = node.style.fontFamily;
    if (node.style.fontSize !== undefined) elem.fontSize = node.style.fontSize;
    if (node.style.fontWeight !== undefined) {
      elem.fontWeight = node.style.fontWeight;
    }
    if (node.style.letterSpacing !== undefined && node.style.letterSpacing !== 0) {
      elem.letterSpacing = node.style.letterSpacing;
    }

    // Text color
    if (node.style.fill) elem.fill = node.style.fill;
  }

  // shadow
  if (node.style.shadow) elem.shadow = node.style.shadow;

  // Recursively convert children
  if (node.children && node.children.length > 0) {
    elem.children = node.children.map(convertNode);
  }

  return elem as PencilNode;
}

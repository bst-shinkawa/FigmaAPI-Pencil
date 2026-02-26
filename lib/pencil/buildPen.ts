import { PenFile, PenElement } from "@/lib/pencil/types";
import { NormalizedNode } from "@/lib/types/normalized";

export function buildPen(
  rawFigma: any,
  normalized: NormalizedNode,
  figmaFileId: string
): PenFile {
  return {
    format: 1,
    version: 1,
    fileId: figmaFileId,
    rawFigma,
    normalized,
    frames: normalized.children.map(convertToPenElements)
  };
}

function convertToPenElements(node: NormalizedNode): PenElement {
  return {
    id: node.id,
    type: mapPenType(node.type),
    name: node.name,
    props: buildProps(node),
    children: node.children.map(convertToPenElements)
  };
}

function mapPenType(type: NormalizedNode["type"]): PenElement["type"] {
  switch (type) {
    case "frame":
      return "frame";
    case "text":
      return "text";
    case "image":
      return "image";
    case "vector":
      return "vector";
    case "component":
      return "component";
    case "group":
      return "group";
    default:
      return "frame";
  }
}

function buildProps(node: NormalizedNode): Record<string, any> {
  const props: Record<string, any> = {};

  props.layout = {
    direction: node.layout.direction,
    gap: node.layout.gap,
    padding: node.layout.padding,
    alignment: node.layout.alignment,
    primaryAxisAlign: node.layout.primaryAxisAlign,
    widthMode: node.layout.widthMode,
    heightMode: node.layout.heightMode
  };

  props.style = {
    fill: node.style.fill,
    stroke: node.style.stroke,
    strokeWidth: node.style.strokeWidth,
    cornerRadius: node.style.cornerRadius,
    shadow: node.style.shadow,
    opacity: node.style.opacity,
    blendMode: node.style.blendMode,
    fontFamily: node.style.fontFamily,
    fontSize: node.style.fontSize,
    fontWeight: node.style.fontWeight,
    lineHeight: node.style.lineHeight,
    letterSpacing: node.style.letterSpacing,
    imageRef: node.style.imageRef
  };

  if (node.text) {
    props.text = {
      content: node.text.content,
      align: node.text.align
    };
  }

  props.constraints = {
    horizontal: node.constraints.horizontal,
    vertical: node.constraints.vertical
  };

  if (node.notes) {
    props.notes = node.notes;
  }

  if (node.componentName) {
    props.componentName = node.componentName;
  }

  return props;
}
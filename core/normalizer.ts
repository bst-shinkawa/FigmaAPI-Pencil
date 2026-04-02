export function normalizeNode(node: any): any {
  // 座標とサイズのクリーンアップ
  const bbox = node.absoluteBoundingBox || node.absoluteRenderBounds || { x: 0, y: 0, width: 0, height: 0 };

  return {
    id: node.id,
    type: mapType(node.type),
    name: node.name || "Untitled",
    
    // 【重要】整数化して指数表記を排除し、最小サイズを保証
    x: Math.round(bbox.x || 0),
    y: Math.round(bbox.y || 0),
    width: Math.max(1, Math.round(bbox.width || 0)),
    height: Math.max(1, Math.round(bbox.height || 0)),
    
    clip: !!node.clipsContent,
    
    // スタイルやレイアウトの抽出（以前のロジックを流用）
    style: {
      fill: formatFill(node.fills),
      imageRef: node.fills?.find((f: any) => f.type === 'IMAGE')?.imageRef
    },
    
    children: (node.children || [])
      .map((child: any) => normalizeNode(child))
  };
}

function mapType(figmaType: string): string {
  const table: Record<string, string> = {
    'FRAME': 'frame',
    'RECTANGLE': 'rectangle',
    'TEXT': 'text',
    'INSTANCE': 'component'
  };
  return table[figmaType] || 'vector';
}

function formatFill(fills: any[]) {
  if (!fills || fills.length === 0) return "#FFFFFF";
  const fill = fills[0];
  if (fill.type === 'SOLID') {
    const { r, g, b, a } = fill.color;
    return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a})`;
  }
  return "#FFFFFF";
}
export function buildPen(normalized: any): any {
  return {
    version: "2.8",
    children: normalized.children.map(transform)
  };
}

function transform(node: any): any {
  const element: any = {
    type: node.type,
    id: node.id,
    name: node.name,
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
    fill: node.style.fill
  };

  if (node.style.imageRef) {
    element.fill = {
      type: "image",
      enabled: true,
      url: `./images/${node.style.imageRef}.png`, // 仮のパス
      mode: "fill"
    };
  }

  if (node.children && node.children.length > 0) {
    element.children = node.children.map(transform);
  }

  return element;
}
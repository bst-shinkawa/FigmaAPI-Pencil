export type NormalizedNode = {
  id: string
  type: "frame" | "text" | "component" | "group" | "vector" | "image"
  name: string

  layout: NormalizedLayout
  constraints: NormalizedConstraints
  style: NormalizedStyle

  text?: NormalizedText
  children: NormalizedNode[]

  notes?: string
  componentName?: string
}

export type NormalizedLayout = {
  direction: "horizontal" | "vertical" | "none"
  gap: number | null
  padding: {
    top: number
    right: number
    bottom: number
    left: number
  }
  alignment: "start" | "center" | "end" | "stretch"
  primaryAxisAlign: "start" | "center" | "end" | "space-between"

  widthMode: "fixed" | "hug" | "fill"
  heightMode: "fixed" | "hug" | "fill"
}

export type NormalizedConstraints = {
  horizontal: "left" | "right" | "center" | "scale" | "stretch"
  vertical: "top" | "bottom" | "center" | "scale" | "stretch"
}

export type NormalizedStyle = {
  fill?: string | null
  stroke?: string | null
  strokeWidth?: number | null

  cornerRadius?:
    | number
    | {
        topLeft: number
        topRight: number
        bottomLeft: number
        bottomRight: number
      }

  shadow?: NormalizedShadow[] | null

  opacity?: number
  blendMode?: string

  fontFamily?: string
  fontSize?: number
  fontWeight?: number
  lineHeight?: number | "auto"
  letterSpacing?: number

  imageRef?: string | null
}

export type NormalizedShadow = {
  color: string
  offsetX: number
  offsetY: number
  blur: number
  spread: number
}

export type NormalizedText = {
  content: string
  align: "left" | "center" | "right" | "justify"
}
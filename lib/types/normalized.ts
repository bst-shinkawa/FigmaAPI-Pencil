export type NormalizedNode = {
  id: string
  type:
    | "frame"
    | "text"
    | "group"
    | "rectangle"
    | "path"
    | "ref"
    | "icon_font"
    | "image"
  name: string

  // geometry extracted from Figma
  x?: number
  y?: number
  width?: number
  height?: number
  rotation?: number
  clip?: boolean

  // visibility
  enabled?: boolean

  // SVG path data (for VECTOR / LINE / BOOLEAN nodes)
  geometry?: string

  // component ref (for INSTANCE → ref)
  ref?: string

  // reusable component marker (for COMPONENT definitions)
  reusable?: boolean

  // icon font (for icon instances)
  iconFontName?: string
  iconFontFamily?: string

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

export type NormalizedStroke = {
  align: "inside" | "center" | "outside"
  thickness: number
  fill?: string
  cap?: string
  join?: string
}

export type NormalizedStyle = {
  fill?: string | null
  stroke?: NormalizedStroke | null
  strokeWidth?: number | null

  cornerRadius?:
    | number
    | number[]  // [topLeft, topRight, bottomRight, bottomLeft]
    | null

  shadow?: NormalizedShadow[] | null

  opacity?: number
  blendMode?: string

  fontFamily?: string
  fontSize?: number
  fontWeight?: string | number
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
  align?: "left" | "center" | "right" | "justify"
  alignVertical?: "top" | "middle" | "bottom"
  textGrowth?: "fixed-width" | "fixed-width-height"
}
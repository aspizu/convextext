import {signal} from "@preact/signals-react"

const DEFAULT_ASPECT_RATIO = 16 / 9
const MIN_ASPECT_RATIO = 1
const MAX_ASPECT_RATIO = 2.4
const DRAW_DEBOUNCE_MS = 80
const MIN_FONT_SIZE = 28
const DEFAULT_FONT_SIZE = 76
const MAX_CONVEXNESS = 24
const DEFAULT_CONVEXNESS = 6
export const MAX_LETTER_GAP = 20
export const MIN_LETTER_GAP = -5
export const MAX_LINE_GAP = 40
export const MIN_LINE_GAP = -10
const PREVIEW_SCALE = 0.5
let drawTimeout: ReturnType<typeof setTimeout> | undefined
let renderGeneration = 0

export const EDITOR_CANVAS_WIDTH = 960

const SYSTEM_FONTS = [
  "Geist",
  "Arial",
  "Helvetica",
  "Inter",
  "Georgia",
  "Times New Roman",
  "Courier New",
  "Verdana",
]

function collectFontFamilies(): string[] {
  const families = new Set<string>()
  for (const face of document.fonts.values()) {
    families.add(face.family.replace(/['"]/g, ""))
  }
  for (const font of SYSTEM_FONTS) {
    families.add(font)
  }
  return [...families].sort((a, b) => a.localeCompare(b))
}

const typefaceOptions = signal<string[]>(collectFontFamilies())

document.fonts.ready.then(() => {
  typefaceOptions.value = collectFontFamilies()
})

export const FONT_WEIGHT_OPTIONS = [
  {label: "Thin", value: "100"},
  {label: "Extra Light", value: "200"},
  {label: "Light", value: "300"},
  {label: "Regular", value: "400"},
  {label: "Medium", value: "500"},
  {label: "Semi Bold", value: "600"},
  {label: "Bold", value: "700"},
  {label: "Extra Bold", value: "800"},
  {label: "Black", value: "900"},
] as const

type ExportQuality = "low" | "medium" | "high"

const text = signal("Hello, World!")
const quality = signal<ExportQuality>("medium")
const fontSize = signal(DEFAULT_FONT_SIZE)
const convexness = signal(DEFAULT_CONVEXNESS)
const color = signal("#E8B830")
const typeface = signal<string>("Instrument Serif")
const fontWeight = signal<string>("700")
const aspectRatio = signal(DEFAULT_ASPECT_RATIO)
const letterGap = signal(0)
const lineGap = signal(0)
const strokeWidth = signal(0)
const strokeColor = signal("#000000")
const previewUrl = signal<string | null>(null)
let currentObjectUrl: string | null = null

function getLineHeight(fontSize: number, gap: number) {
  return Math.round(fontSize * 1.18) + gap
}

function getCanvasHeight(aspectRatioValue: number) {
  return Math.round(EDITOR_CANVAS_WIDTH / aspectRatioValue)
}

function getSafeAspectRatio(value: number) {
  return Math.min(Math.max(value, MIN_ASPECT_RATIO), MAX_ASPECT_RATIO)
}

function getSafeConvexness(value: number) {
  return Math.min(Math.max(value, 0), MAX_CONVEXNESS)
}

function getTextPadding(width: number, height: number) {
  return Math.round(Math.min(width, height) * 0.12)
}

function getTextBox(width: number, height: number) {
  const padding = getTextPadding(width, height)
  return {
    maxWidth: width - padding * 2,
    maxHeight: height - padding * 2,
  }
}

function wrapText(
  context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  value: string,
  maxWidth: number,
) {
  const paragraphs = value.split("\n")
  const lines: string[] = []
  for (const paragraph of paragraphs) {
    const words = paragraph.split(" ")
    let line = ""
    for (const word of words) {
      const candidate = line.length > 0 ? `${line} ${word}` : word
      if (context.measureText(candidate).width <= maxWidth || line.length === 0) {
        line = candidate
      } else {
        lines.push(line)
        line = word
      }
    }
    lines.push(line)
  }
  return lines
}

function getTextLayout(
  context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  value: string,
  fontSizeValue: number,
  fontWeightValue: string,
  typefaceValue: string,
  width: number,
  height: number,
  lineGapValue: number,
) {
  const {maxWidth, maxHeight} = getTextBox(width, height)
  let fontSize = Math.max(fontSizeValue, MIN_FONT_SIZE)
  context.font = `${fontWeightValue} ${fontSize}px ${typefaceValue}`
  let lines = wrapText(context, value, maxWidth)
  let lineHeight = getLineHeight(fontSize, lineGapValue)
  while (lines.length * lineHeight > maxHeight && fontSize > MIN_FONT_SIZE) {
    fontSize -= 2
    lineHeight = getLineHeight(fontSize, lineGapValue)
    context.font = `${fontWeightValue} ${fontSize}px ${typefaceValue}`
    lines = wrapText(context, value, maxWidth)
  }
  return {
    fontSize,
    lineHeight,
    lines,
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function getExportScale(value: ExportQuality): number {
  switch (value) {
    case "low":
      return 1
    case "medium":
      return 2
    case "high":
      return 3
  }
}

function applyConvexDisplacement(
  srcData: Uint8ClampedArray,
  width: number,
  height: number,
  convexnessValue: number,
  bilinear: boolean,
): ImageData {
  const dest = new ImageData(width, height)
  const destData = dest.data

  const strength = getSafeConvexness(convexnessValue) / MAX_CONVEXNESS
  const effect = strength * 0.7
  const cx = width / 2
  const cy = height / 2
  const radius = Math.min(width, height) / 2

  for (let oy = 0; oy < height; oy++) {
    for (let ox = 0; ox < width; ox++) {
      const dx = ox - cx
      const dy = oy - cy
      const l = Math.hypot(dx, dy)
      const d = l / radius
      const z = d < 1 ? 1 - Math.sqrt(1 - d * d) : 1
      const displacement = effect * z

      let sx = ox + dx * displacement
      let sy = oy + dy * displacement

      sx = Math.max(0, Math.min(width - 1, sx))
      sy = Math.max(0, Math.min(height - 1, sy))

      const destIdx = (oy * width + ox) * 4

      if (bilinear) {
        const x1 = Math.floor(sx)
        const y1 = Math.floor(sy)
        const x2 = Math.min(x1 + 1, width - 1)
        const y2 = Math.min(y1 + 1, height - 1)
        const fx = sx - x1
        const fy = sy - y1

        const i11 = (y1 * width + x1) * 4
        const i12 = (y1 * width + x2) * 4
        const i21 = (y2 * width + x1) * 4
        const i22 = (y2 * width + x2) * 4

        for (let c = 0; c < 4; c++) {
          destData[destIdx + c] = Math.round(
            srcData[i11 + c] * (1 - fx) * (1 - fy) +
              srcData[i12 + c] * fx * (1 - fy) +
              srcData[i21 + c] * (1 - fx) * fy +
              srcData[i22 + c] * fx * fy,
          )
        }
      } else {
        const sxInt = Math.round(sx)
        const syInt = Math.round(sy)
        const srcIdx = (syInt * width + sxInt) * 4
        destData[destIdx] = srcData[srcIdx]
        destData[destIdx + 1] = srcData[srcIdx + 1]
        destData[destIdx + 2] = srcData[srcIdx + 2]
        destData[destIdx + 3] = srcData[srcIdx + 3]
      }
    }
  }

  return dest
}

async function renderConvexText(
  scale: number,
  textValue: string,
  fontSizeValue: number,
  fontWeightValue: string,
  typefaceValue: string,
  colorValue: string,
  convexnessValue: number,
  letterGapValue: number,
  lineGapValue: number,
  strokeWidthValue: number,
  strokeColorValue: string,
  bilinear: boolean,
): Promise<Blob> {
  const renderWidth = Math.round(EDITOR_CANVAS_WIDTH * scale)
  const renderHeight = Math.round(renderWidth / getSafeAspectRatio(editor.aspectRatio.value))
  const adjustedFontSize = fontSizeValue * scale
  const adjustedStrokeWidth = strokeWidthValue * scale

  const canvas = new OffscreenCanvas(renderWidth, renderHeight)
  const ctx = canvas.getContext("2d")
  if (ctx === null) throw new Error("Failed to get 2D context")

  ctx.letterSpacing = `${letterGapValue}px`

  const {
    fontSize: fs,
    lineHeight,
    lines,
  } = getTextLayout(
    ctx,
    textValue.trim() || " ",
    adjustedFontSize,
    fontWeightValue,
    typefaceValue,
    renderWidth,
    renderHeight,
    lineGapValue,
  )

  ctx.clearRect(0, 0, renderWidth, renderHeight)
  ctx.font = `${fontWeightValue} ${fs}px ${typefaceValue}`
  ctx.letterSpacing = `${letterGapValue}px`
  ctx.textAlign = "center"
  ctx.textBaseline = "alphabetic"
  ctx.lineJoin = "round"
  ctx.lineCap = "round"

  const textHeight = lines.length * lineHeight
  const startY = (renderHeight - textHeight) / 2 + fs * 0.78

  if (adjustedStrokeWidth > 0) {
    ctx.strokeStyle = strokeColorValue
    ctx.lineWidth = adjustedStrokeWidth
    for (let i = 0; i < lines.length; i++) {
      ctx.strokeText(lines[i], renderWidth / 2, startY + i * lineHeight)
    }
  }

  ctx.fillStyle = colorValue
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], renderWidth / 2, startY + i * lineHeight)
  }

  const flatData = ctx.getImageData(0, 0, renderWidth, renderHeight)
  const displacedData = applyConvexDisplacement(
    flatData.data,
    renderWidth,
    renderHeight,
    convexnessValue,
    bilinear,
  )
  ctx.putImageData(displacedData, 0, 0)

  return canvas.convertToBlob({type: "image/png"})
}

export const editor = {
  text,
  quality,
  fontSize,
  convexness,
  color,
  typeface,
  fontWeight,
  typefaceOptions,
  aspectRatio,
  letterGap,
  lineGap,
  strokeWidth,
  strokeColor,
  previewUrl,
}

export function getEditorCanvasHeight(aspectRatioValue: number) {
  return getCanvasHeight(getSafeAspectRatio(aspectRatioValue))
}

export function getEditorAspectRatioLabel(aspectRatioValue: number) {
  return aspectRatioValue.toFixed(2)
}

export function getEditorFontSizeLabel(fontSizeValue: number) {
  return `${Math.round(fontSizeValue)}px`
}

export function getEditorConvexnessLabel(convexnessValue: number) {
  return `${Math.round(convexnessValue)}px`
}

export function getEditorLetterGapLabel(value: number) {
  return `${Math.round(value)}px`
}

export function getEditorLineGapLabel(value: number) {
  return `${Math.round(value)}px`
}

export function getEditorStrokeWidthLabel(value: number) {
  return `${Math.round(value)}px`
}

export async function drawEditorCanvas() {
  const gen = ++renderGeneration

  try {
    const blob = await renderConvexText(
      PREVIEW_SCALE,
      editor.text.value,
      editor.fontSize.value,
      editor.fontWeight.value,
      editor.typeface.value,
      editor.color.value,
      editor.convexness.value,
      editor.letterGap.value,
      editor.lineGap.value,
      editor.strokeWidth.value,
      editor.strokeColor.value,
      false,
    )

    if (gen !== renderGeneration) return

    if (currentObjectUrl !== null) {
      URL.revokeObjectURL(currentObjectUrl)
    }
    currentObjectUrl = URL.createObjectURL(blob)
    editor.previewUrl.value = currentObjectUrl
  } catch {
    // silent
  }
}

export function scheduleEditorCanvasDraw(_snapshot?: Record<string, unknown>) {
  if (drawTimeout !== undefined) {
    clearTimeout(drawTimeout)
  }
  drawTimeout = setTimeout(() => {
    drawTimeout = undefined
    drawEditorCanvas()
  }, DRAW_DEBOUNCE_MS)
}

export async function exportEditorPng() {
  if (drawTimeout !== undefined) {
    clearTimeout(drawTimeout)
    drawTimeout = undefined
  }

  try {
    const blob = await renderConvexText(
      getExportScale(editor.quality.value),
      editor.text.value,
      editor.fontSize.value,
      editor.fontWeight.value,
      editor.typeface.value,
      editor.color.value,
      editor.convexness.value,
      editor.letterGap.value,
      editor.lineGap.value,
      editor.strokeWidth.value,
      editor.strokeColor.value,
      true,
    )
    downloadBlob(blob, "convextext.png")
  } catch {
    // silent
  }
}

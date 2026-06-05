import {useSignalEffect, computed} from "@preact/signals-react"

import {Layout} from "@/components/layout"
import {editor, scheduleEditorCanvasDraw} from "@/lib/editor"

function hexLuminance(hex: string): number {
  const value = hex.replace("#", "")
  const r = Number.parseInt(value.substring(0, 2), 16)
  const g = Number.parseInt(value.substring(2, 4), 16)
  const b = Number.parseInt(value.substring(4, 6), 16)
  return 0.299 * r + 0.587 * g + 0.114 * b
}

const isLightBackground = computed(() => hexLuminance(editor.color.value) <= 128)

function MainCanvas() {
  useSignalEffect(() => {
    const snapshot = {
      text: editor.text.value,
      quality: editor.quality.value,
      fontSize: editor.fontSize.value,
      convexness: editor.convexness.value,
      color: editor.color.value,
      typeface: editor.typeface.value,
      fontWeight: editor.fontWeight.value,
      typefaceOptions: editor.typefaceOptions.value,
      aspectRatio: editor.aspectRatio.value,
      letterGap: editor.letterGap.value,
      lineGap: editor.lineGap.value,
      strokeWidth: editor.strokeWidth.value,
      strokeColor: editor.strokeColor.value,
    }
    scheduleEditorCanvasDraw(snapshot)
  })
  return (
    <div className="flex size-full items-center justify-center p-6">
      {editor.previewUrl.value !== null && (
        <img
          src={editor.previewUrl.value}
          alt="Text preview"
          className={`w-full max-w-5xl border shadow-sm ${isLightBackground.value ? "bg-neutral-50" : "bg-neutral-950"}`}
          style={{aspectRatio: editor.aspectRatio.value}}
        />
      )}
    </div>
  )
}

export function App() {
  return (
    <Layout>
      <MainCanvas />
    </Layout>
  )
}

export default App

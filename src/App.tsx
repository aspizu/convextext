import {useSignalEffect} from "@preact/signals-react"

import {Layout} from "@/components/layout"
import {editor, scheduleEditorCanvasDraw} from "@/lib/editor"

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
    }
    scheduleEditorCanvasDraw(snapshot)
  })
  return (
    <div className="flex size-full items-center justify-center p-6">
      {editor.previewUrl.value !== null && (
        <img
          src={editor.previewUrl.value}
          alt="Text preview"
          className="w-full max-w-5xl rounded-lg border bg-card shadow-sm"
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

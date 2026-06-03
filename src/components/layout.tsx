import {EllipsisVertical, Sun, Moon, Monitor, FileText, Download} from "lucide-react"

import {Button} from "@/components/ui/button"
import {ColorInput} from "@/components/ui/color-input"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {Slider} from "@/components/ui/slider"
import {Textarea} from "@/components/ui/textarea"
import {
  editor,
  exportEditorPng,
  getEditorAspectRatioLabel,
  getEditorConvexnessLabel,
  getEditorFontSizeLabel,
  getEditorLetterGapLabel,
  getEditorLineGapLabel,
  FONT_WEIGHT_OPTIONS,
  MAX_LETTER_GAP,
  MIN_LETTER_GAP,
  MAX_LINE_GAP,
  MIN_LINE_GAP,
} from "@/lib/editor"
import {theme, setTheme, type Theme} from "@/lib/theme"

const THEME_OPTIONS: {value: Theme; label: string; icon: typeof Sun}[] = [
  {value: "light", label: "Light", icon: Sun},
  {value: "dark", label: "Dark", icon: Moon},
  {value: "system", label: "System", icon: Monitor},
]

/**
 * Renders the application shell and editor controls.
 */
export function Layout({children}: {children: React.ReactNode}) {
  return (
    <div className="grid min-h-svh grid-rows-[auto_1fr]">
      <header className="flex shrink-0 items-center px-2 py-2">
        <span className="flex-1 text-center font-semibold">Convex Text Generator</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Menu">
              <EllipsisVertical />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Theme</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={theme.value}
              onValueChange={(value) => {
                setTheme(value as Theme)
              }}
            >
              {THEME_OPTIONS.map(({value, label, icon: Icon}) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  <Icon className="size-4 shrink-0" />
                  <span className="flex-1">{label}</span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <div className="grid grid-cols-[auto_1fr] overflow-hidden">
        <aside className="flex w-60 flex-col gap-2 border-r p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <FileText className="size-3.5" />
            Text
          </div>
          <Textarea
            value={editor.text.value}
            onChange={(event) => {
              editor.text.value = event.currentTarget.value
            }}
            placeholder="Hello, World!"
            className="min-h-32 resize-none text-xs"
          />
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            Quality
          </div>
          <Select
            value={editor.quality.value}
            onValueChange={(value) => {
              editor.quality.value = value as typeof editor.quality.value
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
            <span>Aspect Ratio</span>
            <span>{getEditorAspectRatioLabel(editor.aspectRatio.value)}:1</span>
          </div>
          <Slider
            min={1}
            max={2.4}
            step={0.01}
            value={[editor.aspectRatio.value]}
            onValueChange={(value) => {
              const [nextValue] = value
              if (nextValue !== undefined) {
                editor.aspectRatio.value = nextValue
              }
            }}
          />
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
            <span>Font Size</span>
            <span>{getEditorFontSizeLabel(editor.fontSize.value)}</span>
          </div>
          <Slider
            min={28}
            max={160}
            step={1}
            value={[editor.fontSize.value]}
            onValueChange={(value) => {
              const [nextValue] = value
              if (nextValue !== undefined) {
                editor.fontSize.value = nextValue
              }
            }}
          />
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
            <span>Convexness</span>
            <span>{getEditorConvexnessLabel(editor.convexness.value)}</span>
          </div>
          <Slider
            min={0}
            max={24}
            step={1}
            value={[editor.convexness.value]}
            onValueChange={(value) => {
              const [nextValue] = value
              if (nextValue !== undefined) {
                editor.convexness.value = nextValue
              }
            }}
          />
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
            <span>Letter Gap</span>
            <span>{getEditorLetterGapLabel(editor.letterGap.value)}</span>
          </div>
          <Slider
            min={MIN_LETTER_GAP}
            max={MAX_LETTER_GAP}
            step={1}
            value={[editor.letterGap.value]}
            onValueChange={(value) => {
              const [nextValue] = value
              if (nextValue !== undefined) {
                editor.letterGap.value = nextValue
              }
            }}
          />
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
            <span>Line Gap</span>
            <span>{getEditorLineGapLabel(editor.lineGap.value)}</span>
          </div>
          <Slider
            min={MIN_LINE_GAP}
            max={MAX_LINE_GAP}
            step={1}
            value={[editor.lineGap.value]}
            onValueChange={(value) => {
              const [nextValue] = value
              if (nextValue !== undefined) {
                editor.lineGap.value = nextValue
              }
            }}
          />
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            Text Color
          </div>
          <ColorInput
            value={editor.color.value}
            onChange={(event) => {
              editor.color.value = event.currentTarget.value
            }}
          />
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            Typeface
          </div>
          <Combobox
            items={editor.typefaceOptions.value}
            value={editor.typeface.value}
            onValueChange={(value) => {
              if (value !== null) {
                editor.typeface.value = value
              }
            }}
          >
            <ComboboxInput className="w-full" placeholder="Select typeface" />
            <ComboboxContent>
              <ComboboxEmpty>No typeface found.</ComboboxEmpty>
              <ComboboxList>
                {editor.typefaceOptions.value.map((font, index) => (
                  <ComboboxItem
                    key={font}
                    value={font}
                    index={index}
                    style={{fontFamily: font}}
                  >
                    {font}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            Font Weight
          </div>
          <Select
            value={editor.fontWeight.value}
            onValueChange={(value) => {
              editor.fontWeight.value = value
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {FONT_WEIGHT_OPTIONS.map((weight) => (
                  <SelectItem key={weight} value={weight}>
                    {weight}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button className="mt-auto w-full gap-2" onClick={exportEditorPng}>
            <Download />
            Export
          </Button>
        </aside>
        <main className="overflow-auto">{children}</main>
      </div>
    </div>
  )
}

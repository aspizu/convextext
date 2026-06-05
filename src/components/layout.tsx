import {Download, EllipsisVertical, FileText, Monitor, Moon, Sun} from "lucide-react"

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
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import {Slider} from "@/components/ui/slider"
import {Textarea} from "@/components/ui/textarea"
import {
  FONT_WEIGHT_OPTIONS,
  MAX_LETTER_GAP,
  MAX_LINE_GAP,
  MIN_LETTER_GAP,
  MIN_LINE_GAP,
  editor,
  exportEditorPng,
  getEditorAspectRatioLabel,
  getEditorConvexnessLabel,
  getEditorFontSizeLabel,
  getEditorLetterGapLabel,
  getEditorLineGapLabel,
  getEditorStrokeWidthLabel,
} from "@/lib/editor"
import {setTheme, theme, type Theme} from "@/lib/theme"

const THEME_OPTIONS: {value: Theme; label: string; icon: typeof Sun}[] = [
  {value: "light", label: "Light", icon: Sun},
  {value: "dark", label: "Dark", icon: Moon},
  {value: "system", label: "System", icon: Monitor},
]

/**
 * Renders the application shell and editor controls using shadcn sidebar components.
 */
export function Layout({children}: {children: React.ReactNode}) {
  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas">
        <SidebarHeader />
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>
              <FileText className="size-3.5" />
              Text
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <Textarea
                value={editor.text.value}
                onChange={(event) => {
                  editor.text.value = event.currentTarget.value
                }}
                placeholder="Hello, World!"
                className="min-h-32 resize-none text-xs"
              />
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Quality</SidebarGroupLabel>
            <SidebarGroupContent>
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
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>
              <span>Aspect Ratio</span>
              <span className="ml-auto text-sidebar-foreground/70 tabular-nums">
                {getEditorAspectRatioLabel(editor.aspectRatio.value)}:1
              </span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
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
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>
              <span>Font Size</span>
              <span className="ml-auto text-sidebar-foreground/70 tabular-nums">
                {getEditorFontSizeLabel(editor.fontSize.value)}
              </span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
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
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>
              <span>Convexness</span>
              <span className="ml-auto text-sidebar-foreground/70 tabular-nums">
                {getEditorConvexnessLabel(editor.convexness.value)}
              </span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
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
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>
              <span>Letter Gap</span>
              <span className="ml-auto text-sidebar-foreground/70 tabular-nums">
                {getEditorLetterGapLabel(editor.letterGap.value)}
              </span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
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
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>
              <span>Line Gap</span>
              <span className="ml-auto text-sidebar-foreground/70 tabular-nums">
                {getEditorLineGapLabel(editor.lineGap.value)}
              </span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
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
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Text Color</SidebarGroupLabel>
            <SidebarGroupContent>
              <ColorInput
                value={editor.color.value}
                onChange={(event) => {
                  editor.color.value = event.currentTarget.value
                }}
              />
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>
              <span>Stroke Width</span>
              <span className="ml-auto text-sidebar-foreground/70 tabular-nums">
                {getEditorStrokeWidthLabel(editor.strokeWidth.value)}
              </span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <Slider
                min={0}
                max={20}
                step={1}
                value={[editor.strokeWidth.value]}
                onValueChange={(value) => {
                  const [nextValue] = value
                  if (nextValue !== undefined) {
                    editor.strokeWidth.value = nextValue
                  }
                }}
              />
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Stroke Color</SidebarGroupLabel>
            <SidebarGroupContent>
              <ColorInput
                value={editor.strokeColor.value}
                onChange={(event) => {
                  editor.strokeColor.value = event.currentTarget.value
                }}
              />
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Typeface</SidebarGroupLabel>
            <SidebarGroupContent>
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
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Font Weight</SidebarGroupLabel>
            <SidebarGroupContent>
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
                    {FONT_WEIGHT_OPTIONS.map(({label, value}) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center gap-2 border-b p-2">
          <SidebarTrigger />
          <span className="flex-1 text-center font-semibold">Convex Text Generator</span>
          <Button variant="default" className="gap-2" onClick={exportEditorPng}>
            <Download />
            Export
          </Button>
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
        <div className="flex-1 overflow-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

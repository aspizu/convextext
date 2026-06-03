import * as React from "react"

import {cn} from "@/lib/utils"

export type ColorInputProps = Omit<React.ComponentProps<"input">, "type">

/**
 * A shadcn-style color input that keeps the browser-native color picker.
 */
function ColorInput({className, ...props}: ColorInputProps) {
  return (
    <input
      type="color"
      data-slot="color-input"
      className={cn(
        "h-8 w-12 min-w-12 cursor-pointer rounded-lg border border-input bg-background p-1 shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&::-moz-color-swatch]:rounded-md [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-md [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0",
        className,
      )}
      {...props}
    />
  )
}

export {ColorInput}

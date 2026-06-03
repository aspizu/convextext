import {signal, effect} from "@preact/signals-react"

export type Theme = "dark" | "light" | "system"

const STORAGE_KEY = "theme"
const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)"

function getStoredTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === "dark" || stored === "light" || stored === "system") {
    return stored
  }
  return "system"
}

function getSystemTheme(): "dark" | "light" {
  return window.matchMedia(COLOR_SCHEME_QUERY).matches ? "dark" : "light"
}

/**
 * The current theme preference (dark, light, or system).
 */
export const theme = signal<Theme>(getStoredTheme())

/**
 * Persist and apply a new theme preference.
 */
export function setTheme(next: Theme): void {
  localStorage.setItem(STORAGE_KEY, next)
  theme.value = next
}

/**
 * Return the effective theme (dark or light), accounting for system preference.
 */
export function getResolvedTheme(): "dark" | "light" {
  const t = theme.value
  return t === "system" ? getSystemTheme() : t
}

function applyTheme(): void {
  const resolved = getResolvedTheme()
  const root = document.documentElement

  const style = document.createElement("style")
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;transition:none!important}",
    ),
  )
  document.head.appendChild(style)

  root.classList.remove("light", "dark")
  root.classList.add(resolved)

  window.getComputedStyle(document.body)
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      style.remove()
    })
  })
}

if (typeof window !== "undefined") {
  effect(applyTheme)

  const mq = window.matchMedia(COLOR_SCHEME_QUERY)
  function handleSystemChange(): void {
    if (theme.value === "system") {
      applyTheme()
    }
  }
  mq.addEventListener("change", handleSystemChange)
}

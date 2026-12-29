import { createDesignStyleSheet } from 'touchmade/design'

import type { ThemeChange, ThemeMode } from 'touchmade/theme-toggle'

import { createFontStyleSheet } from '@/site-font/style-sheet'

import { createDocsStyleSheet } from './docs-colors'

function readStoredThemeName(): string | null {
  try {
    return window.localStorage.getItem('touchmade-theme')
  } catch (error) {
    console.error({ error })

    return null
  }
}

function writeStoredThemeName(themeMode: ThemeMode) {
  try {
    window.localStorage.setItem('touchmade-theme', themeMode)
  } catch (error) {
    console.error({ error })
  }
}

export function readThemeMode(): ThemeMode {
  if (typeof document == 'undefined') {
    return 'light'
  }

  if (document.documentElement.getAttribute('data-theme') == 'dark') {
    return 'dark'
  }

  return 'light'
}

// While a hand still holds the rope of a scene, the theme is only shown. A
// reload in the middle then opens the page in the theme the reader chose last.
export function storeThemeMode(themeMode: ThemeMode, change?: ThemeChange) {
  if (typeof document == 'undefined') {
    return
  }

  document.documentElement.setAttribute('data-theme', themeMode)
  document.documentElement.style.colorScheme = themeMode

  const isDecided = change == null || change.isOnlyShown == false

  if (isDecided) {
    writeStoredThemeName(themeMode)
  }

  for (const showNewTheme of themeListeners) {
    showNewTheme()
  }
}

const themeListeners = new Set<() => void>()

export function subscribeToTheme(showNewTheme: () => void) {
  themeListeners.add(showNewTheme)

  return function stopListening() {
    themeListeners.delete(showNewTheme)
  }
}

// Pages are built ahead of time in the light theme, before the reader is known.
export function readBuiltPageTheme(): ThemeMode {
  return 'light'
}

function applyStoredThemeMode() {
  const stored = readStoredThemeName()

  if (stored == 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark')
    document.documentElement.style.colorScheme = 'dark'

    return
  }

  document.documentElement.setAttribute('data-theme', 'light')
  document.documentElement.style.colorScheme = 'light'
}

export function installThemeColors() {
  if (typeof document == 'undefined') {
    return
  }

  const current = document.getElementById('tm-design')

  if (current != null) {
    return
  }

  const nextStyle = document.createElement('style')

  nextStyle.id = 'tm-design'
  nextStyle.textContent = createPageStyleSheet()
  document.head.append(nextStyle)
}

export function createPageStyleSheet(): string {
  return [
    createDesignStyleSheet(),
    createFontStyleSheet(),
    createDocsStyleSheet(),
  ].join('')
}

// Runs inside the built page before its first drawing, so a reader who chose
// dark never sees the light page, and one on a dark device sees no dark one.
export const applyStoredThemeEarly = `
document.documentElement.setAttribute('data-theme', 'light')

try {
  if (localStorage.getItem('touchmade-theme') == 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark')
    document.documentElement.style.colorScheme = 'dark'
  }
} catch (error) {
  console.error({ error })
}
`

export function installDocsDocument() {
  if (typeof document == 'undefined') {
    return
  }

  document.documentElement.style.height = '100%'
  document.body.style.height = '100%'
  document.body.style.margin = '0'
  document.body.style.overflow = 'hidden'
  installThemeColors()
  applyStoredThemeMode()
}

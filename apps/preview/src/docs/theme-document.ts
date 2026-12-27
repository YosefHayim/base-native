import { createDesignStyleSheet } from 'base-native/design'

import type { ThemeMode } from 'base-native/theme-toggle'

import { createDocsStyleSheet } from './docs-colors'

function readStoredThemeName(): string | null {
  try {
    return window.localStorage.getItem('base-native-theme')
  } catch (error) {
    console.error({ error })

    return null
  }
}

function writeStoredThemeName(themeMode: ThemeMode) {
  try {
    window.localStorage.setItem('base-native-theme', themeMode)
  } catch (error) {
    console.error({ error })
  }
}

export function readThemeMode(): ThemeMode {
  const isDocumentMissing = typeof document == 'undefined'

  if (isDocumentMissing) {
    return 'light'
  }

  const isDark = document.documentElement.getAttribute('data-theme') == 'dark'

  if (isDark) {
    return 'dark'
  }

  return 'light'
}

export function storeThemeMode(themeMode: ThemeMode) {
  const isDocumentMissing = typeof document == 'undefined'

  if (isDocumentMissing) {
    return
  }

  document.documentElement.setAttribute('data-theme', themeMode)
  document.documentElement.style.colorScheme = themeMode
  writeStoredThemeName(themeMode)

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
  const isDark = stored == 'dark'

  if (isDark) {
    document.documentElement.setAttribute('data-theme', 'dark')
    document.documentElement.style.colorScheme = 'dark'

    return
  }

  document.documentElement.setAttribute('data-theme', 'light')
  document.documentElement.style.colorScheme = 'light'
}

export function installThemeColors() {
  const isDocumentMissing = typeof document == 'undefined'

  if (isDocumentMissing) {
    return
  }

  const current = document.getElementById('bn-design')

  const isPresent = current != null

  if (isPresent) {
    return
  }

  const nextStyle = document.createElement('style')

  nextStyle.id = 'bn-design'
  nextStyle.textContent = createPageStyleSheet()
  document.head.append(nextStyle)
}

export function createPageStyleSheet(): string {
  return createDesignStyleSheet() + createDocsStyleSheet()
}

// Runs inside the built page before its first drawing, so a reader who chose
// dark never sees the light page, and one on a dark device sees no dark one.
export const applyStoredThemeEarly = `
document.documentElement.setAttribute('data-theme', 'light')

try {
  if (localStorage.getItem('base-native-theme') == 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark')
    document.documentElement.style.colorScheme = 'dark'
  }
} catch (error) {
  console.error({ error })
}
`

export function installDocsDocument() {
  const isDocumentMissing = typeof document == 'undefined'

  if (isDocumentMissing) {
    return
  }

  document.documentElement.style.height = '100%'
  document.body.style.height = '100%'
  document.body.style.margin = '0'
  document.body.style.overflow = 'hidden'
  installThemeColors()
  applyStoredThemeMode()
}

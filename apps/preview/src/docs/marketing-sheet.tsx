import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import { docsColors } from './docs-colors'

const DESKTOP_WIDTH = 600

interface MarketingSheetProps {
  children: ReactNode
  isFlush?: boolean
}

export function MarketingSheet({
  children,
  isFlush = false,
}: MarketingSheetProps) {
  const { width } = useWindowDimensions()
  const sheetLooks: ViewStyle[] = [looks.sheet]

  if (width >= DESKTOP_WIDTH) {
    sheetLooks.push(looks.desktopSheet)
  }

  if (isFlush) {
    sheetLooks.push(looks.sheetWithoutPadding)
  }

  return <View style={sheetLooks}>{children}</View>
}

// The room inside a flush sheet, given to the section that fills it.
export function useSectionLooks() {
  const { width } = useWindowDimensions()

  if (width < DESKTOP_WIDTH) {
    return {
      section: looks.phoneSection,
      bar: looks.phoneBar,
      padded: looks.phonePadded,
    }
  }

  return {
    section: looks.desktopSection,
    bar: looks.desktopBar,
    padded: looks.desktopPadded,
  }
}

const looks = StyleSheet.create({
  sheet: {
    width: '100%',
    gap: 16,
    padding: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: theme.background,
    boxShadow: docsColors.sheetShadow,
  },
  desktopSheet: {
    padding: 32,
  },
  sheetWithoutPadding: {
    padding: 0,
  },
  desktopSection: {
    padding: 32,
    paddingVertical: 32,
    borderWidth: 0,
    borderBottomWidth: 0,
    borderRadius: 0,
    backgroundColor: theme.transparent,
  },
  phoneSection: {
    padding: 24,
    paddingVertical: 24,
    borderWidth: 0,
    borderBottomWidth: 0,
    borderRadius: 0,
    backgroundColor: theme.transparent,
  },
  desktopBar: {
    paddingHorizontal: 8,
    paddingVertical: 24,
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: theme.transparent,
  },
  phoneBar: {
    paddingHorizontal: 0,
    paddingVertical: 16,
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: theme.transparent,
  },
  desktopPadded: {
    padding: 8,
  },
  phonePadded: {
    padding: 0,
  },
  // For a section that would otherwise draw a second frame inside the sheet.
  flushSection: {
    padding: 0,
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: theme.background,
  },
})

export const flushSectionLook = looks.flushSection

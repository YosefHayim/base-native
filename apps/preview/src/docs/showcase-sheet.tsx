import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { docsColors } from './docs-colors'

interface ShowcaseSheetProps {
  children: ReactNode
}

export function ShowcaseSheet({ children }: ShowcaseSheetProps) {
  return <View style={looks.sheet}>{children}</View>
}

const looks = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: 340,
    gap: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: theme.background,
    boxShadow: docsColors.sheetShadow,
  },
})

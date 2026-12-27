import { CrossFade } from 'base-native/cross-fade'
import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { docsColors } from './docs-colors'

interface ShowcaseSheetProps {
  children: ReactNode
  // Another view, such as a thank you after a form, fades in instead of jumping.
  view?: string
}

export function ShowcaseSheet({ children, view }: ShowcaseSheetProps) {
  if (view == null) {
    return <View style={[looks.sheet, looks.content]}>{children}</View>
  }

  return (
    <View style={looks.sheet}>
      <CrossFade name={view}>
        <View style={looks.content}>{children}</View>
      </CrossFade>
    </View>
  )
}

const looks = StyleSheet.create({
  content: {
    gap: 24,
  },
  sheet: {
    width: '100%',
    maxWidth: 340,
    padding: 24,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: theme.background,
    boxShadow: docsColors.sheetShadow,
  },
})

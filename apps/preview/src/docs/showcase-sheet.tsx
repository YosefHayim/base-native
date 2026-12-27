import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { docsColors } from './docs-colors'
import { WindowBox } from './window-box'
import type { WindowLook } from './window-look'
import { narrowestTablet } from './window-widths'

interface ShowcaseSheetProps {
  children: ReactNode
  // Another view, such as a thank you after a form, fades in instead of jumping.
  view?: string
  // Only needed where a page has more than one.
  id?: string
}

export function ShowcaseSheet({
  children,
  view,
  id = 'docs-showcase',
}: ShowcaseSheetProps) {
  if (view == null) {
    return (
      <WindowBox
        id={id}
        style={[looks.sheet, looks.content]}
        windowLooks={sheetLooks}
      >
        {children}
      </WindowBox>
    )
  }

  return (
    <WindowBox id={id} style={looks.sheet} windowLooks={sheetLooks}>
      <CrossFade name={view}>
        <View style={looks.content}>{children}</View>
      </CrossFade>
    </WindowBox>
  )
}

const sheetLooks: WindowLook[] = [
  { below: narrowestTablet, look: { paddingInline: 18 } },
]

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
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
})

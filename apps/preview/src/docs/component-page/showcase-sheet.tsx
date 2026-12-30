import { createContext, type ReactNode, useContext } from 'react'
import { StyleSheet, View } from 'react-native'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'

import { docsColors } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestTablet } from '@/docs/window/window-widths'

interface ShowcaseSheetProps {
  children: ReactNode
  // Another view, such as a thank you after a form, fades in instead of jumping.
  view?: string
  // Only needed where a page has more than one.
  id?: string
}

// A page with many finished examples gives each of them a name of its own.
export const SharedShowcaseId = createContext<string | null>(null)

export function ShowcaseSheet({
  children,
  view,
  id: ownId = 'docs-showcase',
}: ShowcaseSheetProps) {
  const id = useContext(SharedShowcaseId) ?? ownId

  if (view == null) {
    return (
      <WindowBox
        id={id}
        style={[styles.sheet, styles.content]}
        windowLooks={sheetLooks}
      >
        {children}
      </WindowBox>
    )
  }

  return (
    <WindowBox id={id} style={styles.sheet} windowLooks={sheetLooks}>
      <CrossFade name={view}>
        <View style={styles.content}>{children}</View>
      </CrossFade>
    </WindowBox>
  )
}

const sheetLooks: WindowLook[] = [
  { below: narrowestTablet, look: { paddingInline: 18 } },
]

const styles = StyleSheet.create({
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

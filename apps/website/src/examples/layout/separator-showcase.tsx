import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { Separator } from 'touchmade/separator'

import copy from '@/copy/separator.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestTablet } from '@/docs/window/window-widths'

import { MonthList } from './separator-months'

export function SeparatorShowcase() {
  return (
    <ShowcaseSheet>
      <WindowBox
        id="house-expenses"
        style={styles.sheet}
        windowLooks={sheetLooks}
      >
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Separator entrance="none" />
        <MonthList />
      </WindowBox>
    </ShowcaseSheet>
  )
}

// The sheet around it is narrower on a phone.
const sheetLooks: WindowLook[] = [
  { below: narrowestTablet, look: { marginInline: -18 } },
]

const styles = StyleSheet.create({
  sheet: {
    height: 420,
    overflow: 'hidden',
    marginVertical: -24,
    marginInline: -24,
    borderRadius: 23,
    borderCurve: 'continuous',
  },
  title: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})

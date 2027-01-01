import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { QUIET_TIME } from '@/docs/page-turn/turn-times'
import { docsColors } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  narrowestWindowWithList,
  pageSide,
  pageStart,
} from '@/docs/window/window-widths'
import en from '@/en.json'

interface PageWaitProps {
  isPageLoading: boolean
  isPageLost: boolean
  onTryAgain: () => void
}

// What a wait says. What it looks like stands in page-turn.web.ts.
export function PageWait({
  isPageLoading,
  isPageLost,
  onTryAgain,
}: PageWaitProps) {
  const [isWaitLong, setIsWaitLong] = useState(false)

  useEffect(
    function noticeLongWait() {
      if (isPageLoading == false) {
        return
      }

      function sayThatItLoads() {
        setIsWaitLong(true)
      }

      const quietTimer = setTimeout(sayThatItLoads, QUIET_TIME)

      return function endWait() {
        clearTimeout(quietTimer)
        setIsWaitLong(false)
      }
    },
    [isPageLoading],
  )

  // The status is always there, also when it is empty: a screen reader only
  // announces words that appear inside one it already knows.
  return (
    <WindowBox id="page-wait" style={styles.middle} windowLooks={middleLooks}>
      <View aria-live="polite" role="status" style={styles.spokenWords}>
        {isPageLoading && isWaitLong && <Text>{en.pageLoading}</Text>}
      </View>

      {isPageLost && (
        <View role="alert" style={styles.lost}>
          <Text style={styles.lostWords}>{en.pageLost}</Text>
          <Button label={en.pageTryAgain} size="sm" onPress={onTryAgain} />
        </View>
      )}
    </WindowBox>
  )
}

const middleLooks: WindowLook[] = [
  { below: narrowestWindowWithList, look: { paddingInline: 16 } },
]

const styles = StyleSheet.create({
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingStart: pageStart,
    paddingEnd: pageSide,
    pointerEvents: 'box-none',
  },
  spokenWords: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0,
  },
  lost: {
    maxWidth: 460,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    paddingStart: 20,
    paddingEnd: 12,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
    boxShadow: docsColors.sheetShadow,
  },
  lostWords: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 14,
    lineHeight: 20,
  },
})

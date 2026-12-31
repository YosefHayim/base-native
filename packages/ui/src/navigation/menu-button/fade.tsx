import { useId } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { MENU_CORNER } from './menu-button-thread'

interface MenuFadeProps {
  side: 'top' | 'bottom'
  // From 0 to 1. At 0 there is nothing more to scroll to on this side.
  strength: number
}

// Rows of a long menu go softly into its color before they reach the thread.
export function MenuFade({ side, strength }: MenuFadeProps) {
  const design = useDesign()
  const fadeId = `menu-fade-${useId().replaceAll(':', '')}`
  let opacityAtTop = 1
  let corners: ViewStyle = styles.topCorners

  if (side == 'bottom') {
    opacityAtTop = 0
    corners = styles.bottomCorners
  }

  return (
    <View
      pointerEvents="none"
      style={[styles.fade, corners, { [side]: EDGE_ROOM, opacity: strength }]}
    >
      {/* Android keeps the first size of a rect in percent, and the menu grows. */}
      <Svg
        height="100%"
        preserveAspectRatio="none"
        viewBox="0 0 1 1"
        width="100%"
      >
        <Defs>
          <LinearGradient id={fadeId} x1="0" x2="0" y1="0" y2="1">
            <Stop
              offset="0"
              stopColor={design.background}
              stopOpacity={opacityAtTop}
            />
            <Stop
              offset="1"
              stopColor={design.background}
              stopOpacity={1 - opacityAtTop}
            />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${fadeId})`} height="1" width="1" />
      </Svg>
    </View>
  )
}

// The rows and their fade stay this far inside, so they never cover the thread.
export const EDGE_ROOM = 2
const FADE_HEIGHT = 56
const FADE_CORNER = MENU_CORNER - EDGE_ROOM

const styles = StyleSheet.create({
  fade: {
    position: 'absolute',
    left: EDGE_ROOM,
    right: EDGE_ROOM,
    height: FADE_HEIGHT,
    overflow: 'hidden',
  },
  topCorners: {
    borderTopLeftRadius: FADE_CORNER,
    borderTopRightRadius: FADE_CORNER,
  },
  bottomCorners: {
    borderBottomLeftRadius: FADE_CORNER,
    borderBottomRightRadius: FADE_CORNER,
  },
})

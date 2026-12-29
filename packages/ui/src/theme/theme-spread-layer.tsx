import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Modal,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg'

import { canUseNativeDriver } from '../device/native-driver'
import { useFadeScale } from '../hooks/use-reduced-motion'
import {
  drawThemeSpread,
  type GlowPicture,
  type MovingSpread,
  type SpreadPicture,
  type SpreadScreen,
} from './theme-spreads'

interface ThemeSpreadLayerProps {
  color: string
  milliseconds: number
  spread: MovingSpread
  start: Omit<SpreadScreen, 'width' | 'height'>
  onCovered: () => void
  onGone: () => void
}

interface SpreadShapeProps {
  color: string
  picture: SpreadPicture
}

interface GlowProps {
  color: string
  glow: GlowPicture
}

interface ScreenSize {
  width: number
  height: number
}

// A phone gives no picture of the old screen without another library. So the new
// background covers the screen, the theme changes under it, and it fades away.
export function ThemeSpreadLayer({
  color,
  milliseconds,
  spread,
  start,
  onCovered,
  onGone,
}: ThemeSpreadLayerProps) {
  const fadeScale = useFadeScale()
  const isMoving = useRef(false)
  const drawingPause = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [progress, setProgress] = useState(0)
  const [size, setSize] = useState<ScreenSize | null>(null)
  const [cover] = useState(function createCover() {
    return new Animated.Value(0)
  })
  const [opacity] = useState(function createOpacity() {
    return new Animated.Value(1)
  })

  useEffect(
    function followCover() {
      const follow = cover.addListener(function showProgress({ value }) {
        setProgress(value)
      })

      return function stopMoving() {
        clearTimeout(drawingPause.current)
        cover.removeListener(follow)
        cover.stopAnimation()
        opacity.stopAnimation()
      }
    },
    [cover, opacity],
  )

  function handleLayout(event: LayoutChangeEvent) {
    setSize(event.nativeEvent.layout)

    if (isMoving.current) {
      return
    }

    isMoving.current = true
    coverScreen()
  }

  function coverScreen() {
    const covering = Animated.timing(cover, {
      toValue: 1,
      duration: milliseconds,
      easing: Easing.linear,
      useNativeDriver: false,
    })

    covering.start(function changeThemeUnderneath({ finished }) {
      if (finished) {
        onCovered()
        drawingPause.current = setTimeout(
          fadeAway,
          NEW_THEME_DRAWING_MILLISECONDS,
        )
      }
    })
  }

  function fadeAway() {
    const fading = Animated.timing(opacity, {
      toValue: 0,
      duration: FADE_MILLISECONDS * fadeScale,
      useNativeDriver: canUseNativeDriver(),
    })

    fading.start(function removeLayer({ finished }) {
      if (finished) {
        onGone()
      }
    })
  }

  return (
    <Modal
      animationType="none"
      navigationBarTranslucent
      statusBarTranslucent
      supportedOrientations={ALL_ORIENTATIONS}
      transparent
      visible
      onRequestClose={waitForEnd}
    >
      <Animated.View
        aria-hidden
        onLayout={handleLayout}
        style={[looks.layer, { opacity }]}
      >
        {size != null && (
          <SpreadShape
            color={color}
            picture={drawThemeSpread(spread, { ...start, ...size, progress })}
          />
        )}
      </Animated.View>
    </Modal>
  )
}

function SpreadShape({ color, picture }: SpreadShapeProps) {
  switch (picture.kind) {
    case 'outline':
      return (
        <Svg height="100%" width="100%">
          <Path d={picture.path} fill={color} />
        </Svg>
      )

    case 'glow':
      return <Glow color={color} glow={picture} />

    case 'veil':
      return (
        <View
          style={[
            looks.layer,
            { backgroundColor: color, opacity: picture.opacity },
          ]}
        />
      )
  }
}

function Glow({ color, glow }: GlowProps) {
  if (glow.edgeRadius == 0) {
    return null
  }

  return (
    <Svg height="100%" width="100%">
      <Defs>
        <RadialGradient
          cx={glow.x}
          cy={glow.y}
          gradientUnits="userSpaceOnUse"
          id="theme-spread-glow"
          r={glow.edgeRadius}
        >
          <Stop
            offset={glow.clearRadius / glow.edgeRadius}
            stopColor={color}
            stopOpacity={1}
          />
          <Stop offset={1} stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect fill="url(#theme-spread-glow)" height="100%" width="100%" />
    </Svg>
  )
}

// The back button of a phone cannot stop a movement of less than a second.
function waitForEnd() {}

const FADE_MILLISECONDS = 260
const NEW_THEME_DRAWING_MILLISECONDS = 60
const ALL_ORIENTATIONS: ('portrait' | 'landscape')[] = ['portrait', 'landscape']

const looks = StyleSheet.create({
  layer: {
    flex: 1,
  },
})

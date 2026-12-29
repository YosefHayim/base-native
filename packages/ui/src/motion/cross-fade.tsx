import {
  type ComponentRef,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { keepFocusInNewSheet } from '../device/cross-fade-focus'
import { canUseNativeDriver } from '../device/native-driver'
import { glideEase } from '../hooks/use-glide'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'

interface CrossFadeProps {
  // Another name means other content, and only then something fades.
  name: string
  children: ReactNode
  milliseconds?: number
  style?: StyleProp<ViewStyle>
}

interface Sheet {
  name: string
  children: ReactNode
}

interface FadingSheetProps extends Sheet {
  isLeaving: boolean
  // The place gets lower, and content that leaves must not hang out below it.
  isCut: boolean
  milliseconds: number
  startsVisible: boolean
  onGone: (name: string) => void
  onHeightChange: (height: number) => void
}

// The old content fades out below the new one, so the place is never empty,
// and the height moves to the new one instead of jumping.
export function CrossFade({
  name,
  children,
  milliseconds = 180,
  style,
}: CrossFadeProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const frame = useRef<ComponentRef<typeof View>>(null)
  const [hasChanged, setHasChanged] = useState(false)
  const [current, setCurrent] = useState<Sheet>({ name, children })
  const [leavingSheets, setLeavingSheets] = useState<readonly Sheet[]>([])
  const [isHeightHeld, setIsHeightHeld] = useState(false)
  const [height] = useState(function createHeight() {
    return new Animated.Value(0)
  })
  const [hasHeight, setHasHeight] = useState(false)
  const lastHeight = useRef(0)
  const [isShrinking, setIsShrinking] = useState(false)

  if (current.name != name) {
    const otherSheets = leavingSheets.filter(function staysAway(sheet) {
      return sheet.name != name
    })

    setLeavingSheets([...otherSheets, current])
    setIsHeightHeld(hasHeight && isMotionReduced == false)
    setIsShrinking(false)
    setHasChanged(true)
  }

  if (current.name != name || current.children != children) {
    setCurrent({ name, children })
  }

  useLayoutEffect(
    function moveFocusAlong() {
      if (leavingSheets.length > 0) {
        keepFocusInNewSheet(frame.current)
      }
    },
    [leavingSheets],
  )

  const forgetSheet = useCallback(function forgetSheet(goneName: string) {
    // A menu that closed meanwhile may have given the focus back to it.
    keepFocusInNewSheet(frame.current)

    setLeavingSheets(function dropSheet(sheets) {
      return sheets.filter(function staysHere(sheet) {
        return sheet.name != goneName
      })
    })
  }, [])

  const followHeight = useCallback(
    function followHeight(nextHeight: number) {
      const isLower = nextHeight < lastHeight.current

      lastHeight.current = nextHeight
      setHasHeight(true)

      if (isHeightHeld == false) {
        height.setValue(nextHeight)
        return
      }

      if (isLower) {
        setIsShrinking(true)
      }

      const growing = Animated.timing(height, {
        toValue: nextHeight,
        duration: milliseconds * timeScale,
        easing: glideEase,
        useNativeDriver: false,
      })

      growing.start(function letGoOfHeight({ finished }) {
        if (finished) {
          setIsHeightHeld(false)
        }
      })
    },
    [height, isHeightHeld, milliseconds, timeScale],
  )

  const sheets = [...leavingSheets, { name, children }]

  return (
    <View style={style}>
      <Animated.View ref={frame} style={isHeightHeld && { height }}>
        {sheets.map(function showSheet(sheet) {
          return (
            <FadingSheet
              isCut={isShrinking}
              isLeaving={sheet.name != name}
              key={sheet.name}
              milliseconds={milliseconds}
              name={sheet.name}
              onGone={forgetSheet}
              onHeightChange={followHeight}
              startsVisible={hasChanged == false}
            >
              {sheet.children}
            </FadingSheet>
          )
        })}
      </Animated.View>
    </View>
  )
}

function FadingSheet({
  name,
  children,
  isLeaving,
  isCut,
  milliseconds,
  startsVisible,
  onGone,
  onHeightChange,
}: FadingSheetProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const ownHeight = useRef<number | null>(null)
  const [strength] = useState(function createStrength() {
    return new Animated.Value(Number(startsVisible))
  })

  useEffect(
    function fadeSheet() {
      const fading = Animated.timing(strength, {
        toValue: Number(isLeaving == false),
        duration: milliseconds * timeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start(function leaveWhenGone({ finished }) {
        if (finished && isLeaving) {
          onGone(name)
        }
      })
    },
    [isLeaving, milliseconds, name, onGone, strength, timeScale],
  )

  // Content that comes back while it was leaving is not measured again.
  useEffect(
    function bringBackHeight() {
      if (isLeaving == false && ownHeight.current != null) {
        onHeightChange(ownHeight.current)
      }
    },
    [isLeaving, onHeightChange],
  )

  function rememberHeight(event: LayoutChangeEvent) {
    if (isLeaving) {
      return
    }

    ownHeight.current = event.nativeEvent.layout.height
    onHeightChange(ownHeight.current)
  }

  return (
    <Animated.View
      aria-hidden={isLeaving}
      onLayout={rememberHeight}
      style={[
        { opacity: strength },
        isLeaving && looks.leaving,
        isLeaving && isCut && looks.cut,
        isMotionReduced && isLeaving && looks.gone,
        isMotionReduced && isLeaving == false && looks.there,
      ]}
    >
      {children}
    </Animated.View>
  )
}

const looks = StyleSheet.create({
  leaving: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
    pointerEvents: 'none',
  },
  cut: {
    bottom: 0,
    overflow: 'hidden',
  },
  // With less motion nothing fades, not even for one frame.
  gone: {
    opacity: 0,
  },
  there: {
    opacity: 1,
  },
})

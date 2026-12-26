import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from './native-driver'
import { glideEase } from './use-glide'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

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
  isLifted: boolean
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
  const [hasChanged, setHasChanged] = useState(false)
  const [current, setCurrent] = useState<Sheet>({ name, children })
  const [leavingSheets, setLeavingSheets] = useState<readonly Sheet[]>([])
  const [isHeightHeld, setIsHeightHeld] = useState(false)
  const [height] = useState(function createHeight() {
    return new Animated.Value(0)
  })
  const [hasHeight, setHasHeight] = useState(false)

  if (current.name != name) {
    const otherSheets = leavingSheets.filter(function staysAway(sheet) {
      return sheet.name != name
    })

    setLeavingSheets([...otherSheets, current])
    setIsHeightHeld(hasHeight)
    setHasChanged(true)
  }

  if (current.name != name || current.children != children) {
    setCurrent({ name, children })
  }

  const forgetSheet = useCallback(function forgetSheet(goneName: string) {
    setLeavingSheets(function dropSheet(sheets) {
      return sheets.filter(function staysHere(sheet) {
        return sheet.name != goneName
      })
    })
  }, [])

  const followHeight = useCallback(
    function followHeight(nextHeight: number) {
      setHasHeight(true)

      if (isHeightHeld == false) {
        height.setValue(nextHeight)
        return
      }

      const growing = Animated.timing(height, {
        toValue: nextHeight,
        duration: pickMotionMilliseconds(isMotionReduced, milliseconds),
        easing: glideEase,
        useNativeDriver: false,
      })

      growing.start(function letGoOfHeight({ finished }) {
        if (finished) {
          setIsHeightHeld(false)
        }
      })
    },
    [height, isHeightHeld, isMotionReduced, milliseconds],
  )

  const sheets = [...leavingSheets, { name, children }]

  return (
    <Animated.View style={[style, isHeightHeld && { height }]}>
      {sheets.map(function showSheet(sheet) {
        return (
          <FadingSheet
            isLeaving={sheet.name != name}
            isLifted={sheet.name != name || isHeightHeld}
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
  )
}

function FadingSheet({
  name,
  children,
  isLeaving,
  isLifted,
  milliseconds,
  startsVisible,
  onGone,
  onHeightChange,
}: FadingSheetProps) {
  const isMotionReduced = useReducedMotion()
  const ownHeight = useRef(0)
  const [strength] = useState(function createStrength() {
    return new Animated.Value(Number(startsVisible))
  })

  useEffect(
    function fadeSheet() {
      const fading = Animated.timing(strength, {
        toValue: Number(isLeaving == false),
        duration: pickMotionMilliseconds(isMotionReduced, milliseconds),
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start(function leaveWhenGone({ finished }) {
        if (finished && isLeaving) {
          onGone(name)
        }
      })
    },
    [isLeaving, isMotionReduced, milliseconds, name, onGone, strength],
  )

  // Content that comes back while it was leaving is not measured again.
  useEffect(
    function bringBackHeight() {
      if (isLeaving == false && ownHeight.current > 0) {
        onHeightChange(ownHeight.current)
      }
    },
    [isLeaving, onHeightChange],
  )

  function rememberHeight(event: LayoutChangeEvent) {
    ownHeight.current = event.nativeEvent.layout.height

    if (isLeaving == false) {
      onHeightChange(ownHeight.current)
    }
  }

  return (
    <Animated.View
      aria-hidden={isLeaving}
      onLayout={rememberHeight}
      style={[
        isLifted && looks.lifted,
        isLeaving && looks.leaving,
        { opacity: strength },
      ]}
    >
      {children}
    </Animated.View>
  )
}

const looks = StyleSheet.create({
  lifted: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
  },
  leaving: {
    pointerEvents: 'none',
  },
})

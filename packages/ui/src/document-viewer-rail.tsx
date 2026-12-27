import { useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import type { DocumentViewerLabels } from './document-viewer-words'
import { Text } from './text'
import { useRightToLeft } from './use-right-to-left'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger on the grip doesn't move the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface RailMark {
  id: string
  // How far down the whole document the hit is, from 0 to 1.
  share: number
}

interface DocumentRailProps {
  // How far the document has come, from 0 to 1.
  progress: Animated.Value
  marks: readonly RailMark[]
  pageNumber: number
  pageCount: number
  labels: DocumentViewerLabels
  onProgressChange: (progress: number) => void
  onPageChange: (pageNumber: number) => void
  onFlyingChange: (isFlying: boolean) => void
}

interface GripStart {
  pageY: number
  progress: number
}

// The whole document as one line beside the pages: its grip flies through
// hundreds of them, and the marks show where the hits stand close together.
export function DocumentRail({
  progress,
  marks,
  pageNumber,
  pageCount,
  labels,
  onProgressChange,
  onPageChange,
  onFlyingChange,
}: DocumentRailProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useRightToLeft()
  const [railHeight, setRailHeight] = useState(0)
  const [isHeld, setIsHeld] = useState(false)
  const gripStart = useRef<GripStart>({ pageY: 0, progress: 0 })
  const lastProgress = useRef(0)
  const gripRoom = Math.max(railHeight - GRIP_TOUCH_SIDE, 1)

  function measureRail(event: LayoutChangeEvent) {
    setRailHeight(event.nativeEvent.layout.height)
  }

  function claimTouch() {
    return true
  }

  function keepTouch() {
    return false
  }

  function takeGrip(event: GestureResponderEvent) {
    const { pageY } = event.nativeEvent

    progress.stopAnimation(function rememberStart(startProgress) {
      gripStart.current = { pageY, progress: startProgress }
      lastProgress.current = startProgress
    })
    setIsHeld(true)
    onFlyingChange(true)
  }

  function moveGrip(event: GestureResponderEvent) {
    const movedShare =
      (event.nativeEvent.pageY - gripStart.current.pageY) / gripRoom
    const nextProgress = Math.min(
      Math.max(gripStart.current.progress + movedShare, 0),
      1,
    )

    if (nextProgress != lastProgress.current) {
      lastProgress.current = nextProgress
      onProgressChange(nextProgress)
    }
  }

  function letGripGo() {
    setIsHeld(false)
    onFlyingChange(false)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextPage = readKeyedPage(event.nativeEvent.key, pageNumber, pageCount)

    if (nextPage != null) {
      event.preventDefault()
      event.stopPropagation()
      onPageChange(nextPage)
    }
  }

  function handleSpokenStep(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      onPageChange(pageNumber + 1)
      return
    }

    onPageChange(pageNumber - 1)
  }

  const gripPlace = {
    transform: [
      {
        translateY: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, gripRoom],
          extrapolate: 'clamp',
        }),
      },
    ],
  }

  return (
    <View onLayout={measureRail} pointerEvents="box-none" style={looks.rail}>
      {railHeight > 0 &&
        marks.map(function showMark({ id, share }) {
          const markPlace = {
            top: GRIP_TOUCH_SIDE / 2 + share * gripRoom - 1,
          }

          return (
            <View
              key={id}
              pointerEvents="none"
              style={[looks.mark, markPlace]}
            />
          )
        })}

      <Animated.View
        accessibilityActions={SPOKEN_STEPS}
        accessibilityLabel={labels.page}
        accessibilityRole="adjustable"
        accessibilityValue={{
          min: 1,
          max: pageCount,
          now: pageNumber,
          text: labels.formatPage(pageNumber, pageCount),
        }}
        accessible={true}
        aria-valuemax={pageCount}
        aria-valuemin={1}
        aria-valuenow={pageNumber}
        aria-valuetext={labels.formatPage(pageNumber, pageCount)}
        onAccessibilityAction={handleSpokenStep}
        onKeyDown={handleKeyDown}
        onResponderGrant={takeGrip}
        onResponderMove={moveGrip}
        onResponderRelease={letGripGo}
        onResponderTerminate={letGripGo}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={claimTouch}
        style={[looks.gripTouch, gripPlace]}
        tabIndex={0}
      >
        {isHeld && (
          <View
            pointerEvents="none"
            style={[looks.bubble, isRightToLeft && looks.bubbleMirrored]}
          >
            <Text style={looks.bubbleNumber}>{pageNumber}</Text>
            <Text style={looks.bubbleCount}>{`/ ${pageCount}`}</Text>
          </View>
        )}

        <View style={[looks.grip, isHeld && looks.gripHeld]} />
      </Animated.View>
    </View>
  )
}

function readKeyedPage(
  key: string,
  pageNumber: number,
  pageCount: number,
): number | null {
  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return Math.min(pageNumber + 1, pageCount)

    case 'ArrowUp':
    case 'ArrowLeft':
      return Math.max(pageNumber - 1, 1)

    case 'Home':
      return 1

    case 'End':
      return pageCount

    default:
      return null
  }
}

const GRIP_TOUCH_SIDE = 44
const SPOKEN_STEPS = [{ name: 'increment' }, { name: 'decrement' }] as const
const MARK_ORANGE = '#f0a020'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    rail: {
      position: 'absolute',
      top: 4,
      bottom: 4,
      end: 0,
      width: GRIP_TOUCH_SIDE,
    },
    mark: {
      position: 'absolute',
      end: 3,
      width: 9,
      height: 2.5,
      borderRadius: 1.5,
      backgroundColor: MARK_ORANGE,
    },
    gripTouch: {
      position: 'absolute',
      top: 0,
      start: 0,
      width: GRIP_TOUCH_SIDE,
      height: GRIP_TOUCH_SIDE,
      alignItems: 'flex-end',
      justifyContent: 'center',
      paddingEnd: 4,
      borderRadius: design.radiusMedium,
      cursor: 'pointer',
      touchAction: 'none',
      userSelect: 'none',
    },
    grip: {
      width: 5,
      height: 36,
      borderWidth: 0.5,
      borderColor: design.background,
      borderRadius: 3,
      backgroundColor: design.mutedForeground,
    },
    gripHeld: {
      width: 7,
      borderRadius: 3.5,
      backgroundColor: design.foreground,
    },
    bubble: {
      position: 'absolute',
      end: 24,
      minWidth: 76,
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'center',
      gap: 4,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.foreground,
      boxShadow: design.panelShadow,
    },
    bubbleMirrored: {
      flexDirection: 'row-reverse',
    },
    bubbleNumber: {
      color: design.background,
      fontSize: 17,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    bubbleCount: {
      color: design.background,
      fontSize: 12,
      opacity: 0.7,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

prepareLooks(describeLooks)

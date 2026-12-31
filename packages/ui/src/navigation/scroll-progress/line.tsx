import { useEffect, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { placePieces, type ReadSection } from './scroll-progress-rules'
import {
  type ScrollProgressTrack,
  useReadingNow,
} from './scroll-progress-track'

interface ScrollProgressLineProps {
  track: ScrollProgressTrack
}

// A page without sections is one piece.
const WHOLE_PAGE: readonly ReadSection[] = [
  { id: 'whole', title: '', from: 0, to: 1 },
]

export function ScrollProgressLine({ track }: ScrollProgressLineProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const { sections, sectionId, wayBackShare } = useReadingNow(track)
  const [length, setLength] = useState(0)

  let shownSections = WHOLE_PAGE

  if (sections.length > 0) {
    shownSections = sections
  }

  const pieces = placePieces(shownSections, length, GAP)

  function measureLine(event: LayoutChangeEvent) {
    setLength(event.nativeEvent.layout.width)
  }

  return (
    <View style={styles.line} onLayout={measureLine}>
      {length == 0 && <View style={[styles.piece, styles.wholePiece]} />}

      {length > 0 &&
        shownSections.map(function showPiece({ id, from, to }, place) {
          const piece = pieces[place] ?? { start: 0, length: 0 }

          return (
            <LinePiece
              from={from}
              isCurrent={sections.length > 1 && id == sectionId}
              isRightToLeft={isRightToLeft}
              key={id}
              length={piece.length}
              share={track.share}
              start={piece.start}
              to={to}
            />
          )
        })}

      {wayBackShare != null && length > 0 && (
        <View
          style={[
            styles.wayBack,
            { start: wayBackShare * (length - WAY_BACK_SIDE) },
          ]}
        />
      )}
    </View>
  )
}

interface LinePieceProps {
  from: number
  to: number
  start: number
  length: number
  share: Animated.Value
  isCurrent: boolean
  isRightToLeft: boolean
}

function LinePiece({
  from,
  to,
  start,
  length,
  share,
  isCurrent,
  isRightToLeft,
}: LinePieceProps) {
  const styles = useStyles(createStyles)
  const thickness = usePieceThickness(isCurrent)
  // One more, so no hair of the color shows in a piece nobody read yet.
  let emptyShift = -length - 1

  if (isRightToLeft) {
    emptyShift = length + 1
  }

  const translateX = share.interpolate({
    inputRange: [from, Math.max(to, from + 0.0001)],
    outputRange: [emptyShift, 0],
    extrapolate: 'clamp',
  })

  return (
    <Animated.View
      style={[
        styles.piece,
        { start, width: length, transform: [{ scaleY: thickness }] },
      ]}
    >
      <Animated.View style={[styles.read, { transform: [{ translateX }] }]} />
    </Animated.View>
  )
}

// The section someone reads now is a little thicker.
function usePieceThickness(isCurrent: boolean) {
  const timeScale = useTimeScale()
  let goal = 1

  if (isCurrent) {
    goal = CURRENT_THICKNESS
  }

  const thickness = useAnimatedValue(goal)

  useEffect(
    function growOrShrink() {
      const change = Animated.timing(thickness, {
        toValue: goal,
        duration: 220 * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      change.start()

      return function stopChange() {
        change.stop()
      }
    },
    [goal, thickness, timeScale],
  )

  return thickness
}

const GAP = 3
const LINE_HEIGHT = 6
const WAY_BACK_SIDE = 9
const PIECE_HEIGHT = 3
const CURRENT_THICKNESS = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    line: {
      width: '100%',
      height: LINE_HEIGHT,
    },
    piece: {
      position: 'absolute',
      top: (LINE_HEIGHT - PIECE_HEIGHT) / 2,
      height: PIECE_HEIGHT,
      overflow: 'hidden',
      borderRadius: PIECE_HEIGHT / 2,
      backgroundColor: design.border,
    },
    wholePiece: {
      start: 0,
      end: 0,
    },
    read: {
      width: '100%',
      height: '100%',
      backgroundColor: design.primaryInk,
    },
    wayBack: {
      position: 'absolute',
      top: (LINE_HEIGHT - WAY_BACK_SIDE) / 2,
      width: WAY_BACK_SIDE,
      height: WAY_BACK_SIDE,
      borderWidth: 2,
      borderColor: design.primaryInk,
      borderRadius: WAY_BACK_SIDE / 2,
      backgroundColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)

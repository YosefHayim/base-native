import {
  type ComponentRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Text } from '../../words-and-labels/text/text'
import { type ButtonNotePlace, GAP_BELOW, placeButtonNote } from './note-places'
import { readRoomEdges } from './note-room-places'

interface ButtonNoteProps {
  words: string
  buttonHeight: number
  // Where a button that came apart ends, from its start. Else 0.
  reach: number
  // The middle of a button that lies flat is a little lower.
  lowerBy: number
}

type ViewInstance = ComponentRef<typeof View>

// Why it failed, why it is locked, or what is asked. It takes no room of its
// own, so nothing else on the page moves when it comes.
export function ButtonNote({
  words,
  buttonHeight,
  reach,
  lowerBy,
}: ButtonNoteProps) {
  const styles = useStyles(createStyles)
  const { width: screenWidth } = useWindowDimensions()
  const isRightToLeft = useRightToLeft()
  const timeScale = useTimeScale()
  const button = useRef<ViewInstance>(null)
  const note = useRef<ViewInstance>(null)
  const [place, setPlace] = useState<ButtonNotePlace | null>(null)
  const [noteSize, setNoteSize] = useState({ width: 0, height: 0 })
  const arrival = useAnimatedValue(0)
  const [mostWidth, setMostWidth] = useState(MOST_WIDTH)

  useLayoutEffect(
    function findRoom() {
      const buttonFrame = button.current?.getBoundingClientRect()
      const noteFrame = note.current?.getBoundingClientRect()

      if (button.current == null || buttonFrame == null || noteFrame == null) {
        return
      }

      const edges = readRoomEdges({
        button: button.current,
        noteWidth: noteFrame.width,
        screenWidth,
      })
      const roomForNote = edges.right - edges.left - SCREEN_MARGIN * 2

      // In a narrow card the words need more lines, so they are measured again.
      if (noteFrame.width > roomForNote && roomForNote < mostWidth) {
        setMostWidth(Math.max(roomForNote, SMALLEST_WIDTH))
      }

      let distanceToStart = buttonFrame.left - edges.left
      let distanceToEnd = edges.right - buttonFrame.right

      if (isRightToLeft) {
        distanceToStart = edges.right - buttonFrame.right
        distanceToEnd = buttonFrame.left - edges.left
      }

      const overhang = Math.max(reach - buttonFrame.width, 0)

      setNoteSize({
        width: Math.ceil(noteFrame.width),
        height: Math.ceil(noteFrame.height),
      })
      setPlace(
        placeButtonNote({
          noteWidth: noteFrame.width,
          noteHeight: noteFrame.height,
          buttonWidth: buttonFrame.width + overhang,
          roomAtStart: distanceToStart - SCREEN_MARGIN,
          roomAtEnd: distanceToEnd - overhang - SCREEN_MARGIN,
          roomAbove: buttonFrame.top - edges.top,
          roomBelow: edges.bottom - buttonFrame.bottom,
        }),
      )
    },
    [isRightToLeft, mostWidth, reach, screenWidth],
  )

  useEffect(
    function arrive() {
      const arriving = Animated.timing(arrival, {
        toValue: 1,
        delay: WAIT_MILLISECONDS * timeScale,
        duration: ARRIVE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      arriving.start()

      return function stopArriving() {
        arriving.stop()
      }
    },
    [arrival, timeScale],
  )

  let cameFrom = -8

  if (isRightToLeft) {
    cameFrom = 8
  }

  const translateX = arrival.interpolate({
    inputRange: [0, 1],
    outputRange: [cameFrom, 0],
  })

  function pickPlaceLook() {
    if (place == null) {
      return { start: 0, width: mostWidth, opacity: 0 }
    }

    // Wide enough for the words that were measured, or for fewer in a card.
    const width = Math.min(noteSize.width, mostWidth)

    switch (place.side) {
      case 'below':
        return { top: buttonHeight + GAP_BELOW, start: place.shift, width }

      case 'above':
        return {
          top: -noteSize.height - GAP_BELOW,
          start: place.shift,
          width,
        }

      case 'beside':
        return {
          top: lowerBy,
          start: place.shift,
          width,
          height: buttonHeight,
          justifyContent: 'center' as const,
        }
    }
  }

  return (
    <>
      <View pointerEvents="none" ref={button} style={styles.buttonSize} />
      <View
        aria-hidden={true}
        pointerEvents="none"
        style={[styles.place, pickPlaceLook()]}
      >
        <Animated.View
          style={{ opacity: arrival, transform: [{ translateX }] }}
        >
          <View ref={note} style={styles.note}>
            <Text style={styles.words}>{words}</Text>
          </View>
        </Animated.View>
      </View>
    </>
  )
}

const MOST_WIDTH = 260
const SMALLEST_WIDTH = 96
const SCREEN_MARGIN = 12
const WAIT_MILLISECONDS = 150
const ARRIVE_MILLISECONDS = 120

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    buttonSize: {
      ...StyleSheet.absoluteFill,
    },
    place: {
      position: 'absolute',
      top: 0,
      alignItems: 'flex-start',
    },
    // On the page it can't be seen, and over other words it keeps these readable.
    note: {
      paddingHorizontal: 6,
      paddingVertical: 3,
      backgroundColor: design.background,
    },
    words: {
      color: design.foreground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)

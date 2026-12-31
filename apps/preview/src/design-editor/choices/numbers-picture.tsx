import { StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'
import { MovingNumber } from 'touchmade/parts/moving-number'

import type { EditorNumbers } from '../settings'
import type { PictureMoment } from './choice-tile'

interface NumbersPictureProps extends PictureMoment {
  numbers: EditorNumbers
}

interface PlacedFigure {
  figure: string
  left: number
  top: number
  opacity: number
}

const playedFigures = ['24', '87', '31', '65']

const STANDING = { figure: '24', left: 0, top: 0, opacity: 1 }

// The number that stands, and faint beside it the one that goes or comes.
const restingFigures: Record<EditorNumbers, readonly PlacedFigure[]> = {
  usual: [],
  none: [STANDING],
  roll: [
    { figure: '23', left: 0, top: -14, opacity: 0.4 },
    STANDING,
    { figure: '25', left: 0, top: 14, opacity: 0.4 },
  ],
  slide: [
    { ...STANDING, left: -9 },
    { figure: '25', left: 14, top: 0, opacity: 0.25 },
  ],
  flip: [STANDING],
  fade: [{ ...STANDING, opacity: 0.35 }],
  bounce: [{ ...STANDING, top: -4 }],
  count: [
    { figure: '1', left: -21, top: 0, opacity: 0.4 },
    { figure: '···', left: -8, top: 0, opacity: 0.4 },
    { ...STANDING, left: 12 },
  ],
}

// At rest it hints at its way. Played, the number really changes.
export function NumbersPicture({
  numbers,
  playCount,
  isPlaying,
}: NumbersPictureProps) {
  const styles = useStyles(createStyles)
  const playedFigure = playedFigures[playCount % playedFigures.length] ?? ''

  if (isPlaying == false) {
    return <RestingNumber numbers={numbers} />
  }

  if (numbers == 'usual') {
    return (
      <MovingNumber style={styles.figure} usualEffect="count">
        {playedFigure}
      </MovingNumber>
    )
  }

  return (
    <MovingNumber effect={numbers} style={styles.figure}>
      {playedFigure}
    </MovingNumber>
  )
}

function RestingNumber({ numbers }: { numbers: EditorNumbers }) {
  const styles = useStyles(createStyles)

  if (numbers == 'usual') {
    return <Icon name="spark" width={20} />
  }

  return (
    <View style={styles.room}>
      {restingFigures[numbers].map(function showFigure(placedFigure) {
        const { figure, ...place } = placedFigure

        return (
          <Text key={figure} style={[styles.figure, styles.placed, place]}>
            {figure}
          </Text>
        )
      })}
      {numbers == 'flip' && <View style={styles.fold} />}
      {numbers == 'bounce' && <View style={styles.ground} />}
    </View>
  )
}

const ROOM_WIDTH = 54

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    figure: {
      color: design.foreground,
      fontSize: 16,
      lineHeight: 24,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    room: {
      width: ROOM_WIDTH,
      height: 24,
      alignItems: 'center',
      overflow: 'hidden',
    },
    placed: {
      position: 'absolute',
      width: ROOM_WIDTH,
      textAlign: 'center',
    },
    ground: {
      position: 'absolute',
      bottom: 1,
      width: 20,
      height: 2,
      borderRadius: 1,
      opacity: 0.4,
      backgroundColor: design.foreground,
    },
    // Two flaps with a gap, as on a board at a station.
    fold: {
      position: 'absolute',
      top: 11,
      width: 28,
      height: 1.5,
      backgroundColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)

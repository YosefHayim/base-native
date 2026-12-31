import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useGlide } from '../../hooks/use-glide'
import {
  type DrawnPart,
  describeMeter,
  type MeterRoom,
  mixMeters,
  readShareOfTotal,
  type StackedMeterPart,
} from './rules'

export type MeterSize = 'sm' | 'md' | 'lg'

interface MeterBarProps {
  // What a screen reader says about the whole bar.
  label: string
  parts: readonly StackedMeterPart[]
  room: MeterRoom
  total: number
  chosenId: string | null
  size: MeterSize
  onChoose: (partId: string | null) => void
}

interface BarPieceProps {
  part: DrawnPart
  height: number
  corners: BarCorners
  share: number
  onChoose: (partId: string | null) => void
}

interface BarCorners {
  isFirst: boolean
  isLast: boolean
}

// The list below says and chooses the same, so only a finger or a mouse can
// press the bar itself.
export function MeterBar({
  label,
  parts,
  room,
  total,
  chosenId,
  size,
  onChoose,
}: MeterBarProps) {
  const styles = useStyles(createStyles)
  const target = describeMeter({ parts, barTotal: room.barTotal, chosenId })
  const emptyParts = target.parts.map(function emptyPart(part) {
    return { ...part, amount: 0 }
  })
  const moment = useGlide({
    start: { ...target, parts: emptyParts },
    target,
    mix: mixMeters,
  })

  const height = BAR_HEIGHTS[size]
  const lastPart = moment.parts.at(-1)
  let free = moment.barTotal

  for (const part of moment.parts) {
    free -= part.amount
  }

  const hasFreeRoom = readShareOfTotal(free, moment.barTotal) > SMALLEST_SHARE
  const totalPlace = readShareOfTotal(total, moment.barTotal) * 100

  return (
    <View accessibilityLabel={label} role="img" style={styles.bar}>
      <View style={styles.pieces}>
        {moment.parts.map(function showPiece(part, place) {
          return (
            <BarPiece
              corners={{
                isFirst: place == 0,
                isLast: part.id == lastPart?.id && hasFreeRoom == false,
              }}
              height={height}
              key={part.id}
              part={part}
              share={readShareOfTotal(part.amount, moment.barTotal)}
              onChoose={onChoose}
            />
          )
        })}

        {hasFreeRoom && (
          <FreePiece
            height={height}
            isAlone={moment.barTotal == free}
            share={readShareOfTotal(free, moment.barTotal)}
            onChoose={onChoose}
          />
        )}
      </View>

      {room.over > 0 && (
        <View style={styles.totalRoom}>
          <View
            style={[
              styles.totalMark,
              { height: height + MARK_REACH, start: `${totalPlace}%` },
            ]}
          />
        </View>
      )}
    </View>
  )
}

function BarPiece({ part, height, corners, share, onChoose }: BarPieceProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { presence, shade } = part

  const fillLook = {
    height: height * (LOW_HEIGHT + (1 - LOW_HEIGHT) * presence),
    opacity: shade * (LOW_STRENGTH + (1 - LOW_STRENGTH) * presence),
    backgroundColor: part.color ?? design.primary,
  }

  if (share == 0) {
    return null
  }

  return (
    <Pressable
      aria-hidden={true}
      focusable={false}
      style={[styles.piece, describeWidth(share)]}
      tabIndex={-1}
      onPress={function choosePiece() {
        onChoose(part.id)
      }}
    >
      <View
        style={[
          styles.fill,
          corners.isFirst && styles.firstFill,
          corners.isLast && styles.lastFill,
          fillLook,
        ]}
      />
    </Pressable>
  )
}

interface FreePieceProps extends Pick<BarPieceProps, 'height' | 'share'> {
  isAlone: boolean
  onChoose: (partId: string | null) => void
}

// A press where nothing is lets go of the chosen part.
function FreePiece({ height, share, isAlone, onChoose }: FreePieceProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      aria-hidden={true}
      focusable={false}
      style={[styles.piece, describeWidth(share)]}
      tabIndex={-1}
      onPress={function letGo() {
        onChoose(null)
      }}
    >
      <View
        style={[
          styles.fill,
          styles.free,
          styles.lastFill,
          isAlone && styles.firstFill,
          { height },
        ]}
      />
    </Pressable>
  )
}

// A tiny part stays wide enough to be seen, and leaves without a jump.
function describeWidth(share: number) {
  return {
    flexGrow: share,
    minWidth: Math.min(LEAST_WIDTH, share * WIDTH_OF_LEAVING),
  }
}

const BAR_HEIGHTS = { sm: 10, md: 20, lg: 32 }
const LOW_HEIGHT = 0.6
const LOW_STRENGTH = 0.45
const LEAST_WIDTH = 5
const WIDTH_OF_LEAVING = 2000
const SMALLEST_SHARE = 0.0001
const MARK_REACH = 10
const INNER_CORNER = 3

function createStyles(design: Design) {
  const innerCorner = Math.min(INNER_CORNER, design.radiusMedium)

  const styles = StyleSheet.create({
    bar: {
      width: '100%',
      height: TOUCH_SIDE,
    },
    pieces: {
      flexDirection: 'row',
      gap: 2,
    },
    piece: {
      flexBasis: 0,
      flexShrink: 1,
      height: TOUCH_SIDE,
      justifyContent: 'center',
    },
    fill: {
      borderRadius: innerCorner,
    },
    firstFill: {
      borderTopStartRadius: design.radiusMedium,
      borderBottomStartRadius: design.radiusMedium,
    },
    lastFill: {
      borderTopEndRadius: design.radiusMedium,
      borderBottomEndRadius: design.radiusMedium,
    },
    free: {
      backgroundColor: design.secondary,
    },
    totalRoom: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      justifyContent: 'center',
      pointerEvents: 'none',
    },
    totalMark: {
      position: 'absolute',
      width: 2,
      marginStart: -2,
      borderRadius: 1,
      backgroundColor: design.destructive,
      outlineColor: design.background,
      outlineStyle: 'solid',
      outlineWidth: 2,
    },
  })

  return styles
}

prepareStyles(createStyles)

import { StyleSheet, View } from 'react-native'
import Svg, { Line } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { MovingMarker } from '../../motion/moving-marker'
import { readRestingGoal } from '../../motion/moving-marker-shape'
import { Text } from '../../words-and-labels/text/text'
import { MOST_AMOUNT, writeAmount } from './amounts'
import { listBandsFromTheLeft } from './strip'

interface PhotoScaleProps {
  // Nothing until a tool is chosen.
  amount: number | null
  photoWidth: number
  isRightToLeft: boolean
}

const TICKS_HEIGHT = 16
const POINTER_WIDTH = 3
const TICK_AMOUNTS = listTickAmounts()

// As wide as the photo above it: under every band stands the band's own amount.
export function PhotoScale({
  amount,
  photoWidth,
  isRightToLeft,
}: PhotoScaleProps) {
  const styles = useStyles(createStyles)
  const bandAmounts = listBandsFromTheLeft(isRightToLeft)

  return (
    <View
      aria-hidden={true}
      pointerEvents="none"
      style={[styles.scale, amount == null && styles.waitingScale]}
    >
      <View style={styles.ticks}>
        <Svg height={TICKS_HEIGHT} width="100%">
          {TICK_AMOUNTS.map(function showTick(tickAmount) {
            return <Tick amount={tickAmount} key={tickAmount} />
          })}
        </Svg>

        {amount != null && photoWidth > 0 && (
          <Pointer
            amount={amount}
            isRightToLeft={isRightToLeft}
            photoWidth={photoWidth}
          />
        )}
      </View>

      <View style={styles.amounts}>
        {bandAmounts.map(function showAmount(bandAmount) {
          return (
            <Text
              key={bandAmount}
              maxFontSizeMultiplier={1.3}
              numberOfLines={1}
              style={[
                styles.amount,
                bandAmount == amount && styles.chosenAmount,
              ]}
            >
              {writeAmount(bandAmount)}
            </Text>
          )
        })}
      </View>
    </View>
  )
}

interface PointerProps {
  amount: number
  photoWidth: number
  isRightToLeft: boolean
}

function Pointer({ amount, photoWidth, isRightToLeft }: PointerProps) {
  const styles = useStyles(createStyles)
  let shareFromTheLeft = readShare(amount)

  if (isRightToLeft) {
    shareFromTheLeft = 1 - shareFromTheLeft
  }

  const left = shareFromTheLeft * photoWidth - POINTER_WIDTH / 2
  const goal = readRestingGoal({ left, width: POINTER_WIDTH }, false)

  return (
    <MovingMarker
      goal={goal}
      radius={POINTER_WIDTH}
      raised={false}
      style={styles.pointer}
      thickness={TICKS_HEIGHT}
    />
  )
}

interface TickProps {
  amount: number
}

function Tick({ amount }: TickProps) {
  const design = useDesign()
  const place = `${readShare(amount) * 100}%`
  const isUnderBandMiddle = amount % 40 == 0
  let height = 5
  let strength = 0.28

  if (isUnderBandMiddle) {
    height = 10
    strength = 0.6
  }

  return (
    <Line
      stroke={design.foreground}
      strokeLinecap="round"
      strokeOpacity={strength}
      strokeWidth={1.5}
      x1={place}
      x2={place}
      y1={TICKS_HEIGHT - 1}
      y2={TICKS_HEIGHT - height}
    />
  )
}

function readShare(amount: number) {
  return (amount + MOST_AMOUNT) / (2 * MOST_AMOUNT)
}

function listTickAmounts() {
  const amounts = []
  let nextAmount = -90

  while (nextAmount < MOST_AMOUNT) {
    amounts.push(nextAmount)
    nextAmount += 10
  }

  return amounts
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    scale: {
      gap: 4,
    },
    waitingScale: {
      opacity: 0.4,
    },
    ticks: {
      height: TICKS_HEIGHT,
    },
    pointer: {
      backgroundColor: design.primaryInk,
    },
    amounts: {
      flexDirection: 'row',
    },
    amount: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
      textAlign: 'center',
    },
    chosenAmount: {
      color: design.foreground,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)

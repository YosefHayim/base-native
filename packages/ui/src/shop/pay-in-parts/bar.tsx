import { useEffect } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { glideEase } from '../../hooks/use-glide'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import type { PlacedPayment, PlanSums } from './rules'

interface PaymentBarProps {
  placedPayments: readonly PlacedPayment[]
  sums: PlanSums
}

// A piece for every payment, as wide as its amount. Many pieces would be too
// thin to see, so a long plan is one line. The words above say the same.
export function PaymentBar({ placedPayments, sums }: PaymentBarProps) {
  const styles = useStyles(createStyles)

  const keptPayments = placedPayments.filter(function isKept({ stage }) {
    return stage.kind != 'refunded'
  })

  if (keptPayments.length > MOST_PIECES) {
    return (
      <View aria-hidden style={styles.bar}>
        <BarPiece hasTrouble={false} share={readShare(sums)} weight={1} />
      </View>
    )
  }

  return (
    <View aria-hidden style={styles.bar}>
      {keptPayments.map(function showPiece({ payment, stage }) {
        const isPaid = stage.kind == 'paid'

        return (
          <BarPiece
            hasTrouble={stage.kind == 'late' || stage.kind == 'failed'}
            key={payment.id}
            share={Number(isPaid)}
            weight={payment.amount}
          />
        )
      })}
    </View>
  )
}

interface BarPieceProps {
  weight: number
  // From 0 to 1.
  share: number
  hasTrouble: boolean
}

function BarPiece({ weight, share, hasTrouble }: BarPieceProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const shownShare = useAnimatedValue(share)

  useEffect(
    function fillPiece() {
      const filling = Animated.timing(shownShare, {
        toValue: share,
        duration: FILL_MILLISECONDS * timeScale,
        easing: glideEase,
        // A width can't move on the native driver.
        useNativeDriver: false,
      })

      filling.start()

      return function stopFilling() {
        filling.stop()
      }
    },
    [share, shownShare, timeScale],
  )

  const width = shownShare.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  })

  return (
    <View
      style={[styles.piece, { flexGrow: weight }, hasTrouble && styles.trouble]}
    >
      <Animated.View style={[styles.fill, { width }]} />
    </View>
  )
}

function readShare({ paid, total }: PlanSums): number {
  if (total == 0) {
    return 0
  }

  return paid / total
}

const MOST_PIECES = 12
const FILL_MILLISECONDS = 400
const BAR_HEIGHT = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bar: {
      flexDirection: 'row',
      gap: 4,
      height: BAR_HEIGHT,
    },
    piece: {
      flexBasis: 0,
      minWidth: BAR_HEIGHT / 2,
      overflow: 'hidden',
      borderRadius: BAR_HEIGHT / 2,
      backgroundColor: design.secondary,
    },
    trouble: {
      backgroundColor: design.destructive,
    },
    fill: {
      height: '100%',
      borderRadius: BAR_HEIGHT / 2,
      backgroundColor: design.chosenControl,
    },
  })

  return styles
}

prepareStyles(createStyles)

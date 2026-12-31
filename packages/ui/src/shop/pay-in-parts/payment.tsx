import { StyleSheet, View } from 'react-native'
import {
  type ButtonStatus,
  StatusButton,
} from '../../buttons/status-button/status-button'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { CheckMark } from '../../icons/check-mark'
import { ClockIcon } from '../../icons/single/clock-glyph'
import { UndoIcon } from '../../icons/single/undo-glyph'
import { Text } from '../../words-and-labels/text/text'
import type { PaymentStage, PlacedPayment } from './rules'

interface PaymentRowProps {
  placedPayment: PlacedPayment
  day: string
  amount: string
  // Null where the day says it all.
  line: string | null
  feeLine: string | null
  isLast: boolean
  // Null where nothing can be paid now.
  payLabel: string | null
  payStatus: ButtonStatus
  onPay: () => void
}

export function PaymentRow({
  placedPayment,
  day,
  amount,
  line,
  feeLine,
  isLast,
  payLabel,
  payStatus,
  onPay,
}: PaymentRowProps) {
  const styles = useStyles(createStyles)
  const { payment, place, stage } = placedPayment
  const hasTrouble = stage.kind == 'late' || stage.kind == 'failed'
  const isPaid = stage.kind == 'paid'
  const isRefunded = stage.kind == 'refunded'
  const isQuiet = isPaid || isRefunded

  return (
    <View role="listitem" style={styles.row}>
      <View aria-hidden style={styles.rail}>
        <PaymentMark place={place} stage={stage} />
        {isLast == false && (
          <View style={[styles.railLine, isPaid && styles.railLinePaid]} />
        )}
      </View>

      <View style={[styles.details, isLast && styles.lastDetails]}>
        <View style={styles.heading}>
          <Text style={[styles.day, isQuiet && styles.quiet]}>{day}</Text>
          <Text
            style={[
              styles.amount,
              isQuiet && styles.quiet,
              isRefunded && styles.crossedOut,
            ]}
          >
            {amount}
          </Text>
        </View>

        {line != null && (
          <Text style={[styles.line, hasTrouble && styles.trouble]}>
            {line}
          </Text>
        )}

        {feeLine != null && <Text style={styles.line}>{feeLine}</Text>}

        {payment.note != null && (
          <Text style={styles.line}>{payment.note}</Text>
        )}

        {payLabel != null && (
          <StatusButton
            entrance="none"
            label={payLabel}
            size="sm"
            status={payStatus}
            style={styles.button}
            onPress={onPay}
          />
        )}
      </View>
    </View>
  )
}

interface PaymentMarkProps {
  place: number
  stage: PaymentStage
}

// Paid, waiting, on its way and in trouble have their own signs, so nobody has
// to tell colors apart.
function PaymentMark({ place, stage }: PaymentMarkProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  switch (stage.kind) {
    case 'paid':
      return (
        <View style={[styles.mark, styles.markPaid]}>
          <CheckMark color={design.primaryForeground} />
        </View>
      )

    case 'late':
    case 'failed':
      return (
        <View style={[styles.mark, styles.markTrouble]}>
          <Text
            maxFontSizeMultiplier={1}
            style={[styles.markWords, styles.markWordsTrouble]}
          >
            !
          </Text>
        </View>
      )

    case 'processing':
      return (
        <View style={styles.mark}>
          <ClockIcon
            color="mutedForeground"
            height={CLOCK_SIDE}
            width={CLOCK_SIDE}
          />
        </View>
      )

    case 'refunded':
      return (
        <View style={styles.mark}>
          <UndoIcon
            color="mutedForeground"
            height={CLOCK_SIDE}
            width={CLOCK_SIDE}
          />
        </View>
      )

    case 'next':
    case 'later':
      return (
        <View style={[styles.mark, stage.kind == 'next' && styles.markNext]}>
          <Text
            maxFontSizeMultiplier={1}
            style={[
              styles.markWords,
              stage.kind == 'next' && styles.markWordsNext,
            ]}
          >
            {place}
          </Text>
        </View>
      )
  }
}

const MARK_SIDE = 26
const CLOCK_SIDE = 15

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: 12,
    },
    rail: {
      alignItems: 'center',
    },
    railLine: {
      flex: 1,
      width: 2,
      backgroundColor: design.border,
    },
    railLinePaid: {
      backgroundColor: design.chosenControl,
    },
    mark: {
      width: MARK_SIDE,
      height: MARK_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.border,
      borderRadius: MARK_SIDE / 2,
    },
    markPaid: {
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    markTrouble: {
      borderColor: design.destructive,
      backgroundColor: design.destructive,
    },
    markNext: {
      borderColor: design.chosenControl,
    },
    markWords: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    markWordsNext: {
      color: design.foreground,
    },
    markWordsTrouble: {
      color: design.destructiveForeground,
      fontSize: 14,
    },
    details: {
      flex: 1,
      minWidth: 0,
      gap: 2,
      // The words stand in the middle of the mark beside them.
      paddingTop: 2,
      paddingBottom: 18,
    },
    lastDetails: {
      paddingBottom: 0,
    },
    // A very large amount goes to the next line and stays whole.
    heading: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      columnGap: 12,
    },
    day: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize + 1,
      fontWeight: '500',
      lineHeight: 22,
    },
    amount: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize + 1,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
      lineHeight: 22,
    },
    quiet: {
      color: design.mutedForeground,
    },
    crossedOut: {
      textDecorationLine: 'line-through',
    },
    line: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    trouble: {
      color: design.destructiveInk,
    },
    button: {
      alignSelf: 'flex-start',
      marginTop: 8,
    },
  })

  return styles
}

prepareStyles(createStyles)

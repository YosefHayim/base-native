import { StyleSheet, View } from 'react-native'
import { ChoiceCardGroup } from '../../choices/choice-card/choice-card'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { Problem } from './questions'
import {
  findById,
  type RefundChoice,
  type RefundSums,
  type ReturnableItem,
  type ReturnRequest,
  readRefundSums,
} from './rules'
import type { ReturnItemsWords } from './words'

interface RefundPartProps {
  request: ReturnRequest
  items: readonly ReturnableItem[]
  refunds: readonly RefundChoice[]
  isDisabled: boolean
  isMissing: boolean
  words: ReturnItemsWords
  writeAmount: (cents: number) => string
  onRefundChange: (refundId: string) => void
}

// Every way shows what it gives back, so nobody has to work out the extra or
// the fee.
export function RefundPart({
  request,
  items,
  refunds,
  isDisabled,
  isMissing,
  words,
  writeAmount,
  onRefundChange,
}: RefundPartProps) {
  const styles = useStyles(createStyles)
  const chosenRefund = findById(refunds, request.refundId)

  const choices = refunds.map(function toChoice(refund) {
    const { total } = readRefundSums(request.lines, items, refund)
    const { id, title } = refund
    const detail = writeAmount(total)

    if (refund.description == null) {
      return { id, title, detail }
    }

    return { id, title, detail, description: refund.description }
  })

  return (
    <View style={styles.part}>
      <Text style={styles.title}>{words.refund}</Text>

      <ChoiceCardGroup
        choices={choices}
        disabled={isDisabled}
        label={words.refund}
        value={request.refundId ?? ''}
        onValueChange={onRefundChange}
      />

      {isMissing && <Problem line={words.refundMissing} />}

      {chosenRefund != null && (
        <RefundTable
          sums={readRefundSums(request.lines, items, chosenRefund)}
          words={words}
          writeAmount={writeAmount}
        />
      )}
    </View>
  )
}

interface RefundTableProps {
  sums: RefundSums
  words: ReturnItemsWords
  writeAmount: (cents: number) => string
}

function RefundTable({ sums, words, writeAmount }: RefundTableProps) {
  const styles = useStyles(createStyles)
  const hasParts = sums.bonus != 0 || sums.fee != 0

  return (
    <View style={styles.table}>
      {hasParts && (
        <SumRow label={words.itemsTotal} amount={writeAmount(sums.items)} />
      )}
      {sums.bonus != 0 && (
        <SumRow label={words.bonus} amount={writeAmount(sums.bonus)} />
      )}
      {sums.fee != 0 && (
        <SumRow label={words.fee} amount={writeAmount(-sums.fee)} />
      )}

      <View style={styles.sum}>
        <Text style={styles.total}>{words.total}</Text>
        <MovingNumber style={styles.totalAmount}>
          {writeAmount(sums.total)}
        </MovingNumber>
      </View>
    </View>
  )
}

interface SumRowProps {
  label: string
  amount: string
}

function SumRow({ label, amount }: SumRowProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.sum}>
      <Text style={styles.sumLabel}>{label}</Text>
      <Text style={styles.sumAmount}>{amount}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    part: {
      gap: 10,
    },
    title: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 24,
    },
    table: {
      gap: 8,
      paddingTop: 8,
    },
    sum: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: 12,
    },
    sumLabel: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    sumAmount: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    total: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      lineHeight: 24,
    },
    totalAmount: {
      color: design.foreground,
      fontSize: 22,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.5,
    },
  })

  return styles
}

prepareStyles(createStyles)

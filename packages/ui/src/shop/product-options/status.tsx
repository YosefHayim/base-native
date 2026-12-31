import { StyleSheet, View } from 'react-native'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Announcement } from '../../device/announcement'
import { CrossFade } from '../../motion/cross-fade'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import type { ChoiceState } from './rules'
import type { ProductOptionsWords } from './words'

interface ChoiceStatusProps {
  words: ProductOptionsWords
  state: ChoiceState
  // The price as the reader's country writes it. Null where it isn't made.
  price: string | null
  // Such as "Moss, 43".
  choiceName: string
  // The first option without a choice.
  missingOption: string | null
  // The nearest thing one can buy, such as "Moss, 42".
  wayOutName: string | null
  isWaitingForIt: boolean
  hasChosen: boolean
  onTakeWayOut: () => void
  onTellMe: (() => void) | undefined
}

// The price and whether one can have it. What can't be bought says why, and
// offers the nearest thing that can.
export function ChoiceStatus({
  words,
  state,
  price,
  choiceName,
  missingOption,
  wayOutName,
  isWaitingForIt,
  hasChosen,
  onTakeWayOut,
  onTellMe,
}: ChoiceStatusProps) {
  const styles = useStyles(createStyles)
  const isGone = state.kind == 'sold-out' || state.kind == 'not-made'
  const line = writeStateLine({ words, state, choiceName, missingOption })
  const note = readNote(state)
  let sheetName = 'to-buy'
  let wayOutLabel: string | null = null
  let announcedParts = [line, price]

  if (wayOutName != null) {
    wayOutLabel = words.takeInstead.replace('{choice}', wayOutName)
  }

  if (isGone) {
    sheetName = `${state.kind}-${choiceName}`
    announcedParts = [line, note ?? null, wayOutLabel]
  }

  // The first choice is read with the page. After that every change is said.
  if (hasChosen == false) {
    announcedParts = []
  }

  return (
    <View>
      <Announcement words={announcedParts.filter(Boolean).join('. ')} />

      <CrossFade name={sheetName}>
        {isGone == false && (
          <View style={styles.toBuy}>
            <MovingNumber style={styles.price}>{price ?? ''}</MovingNumber>
            <StockLine line={line} state={state} />
          </View>
        )}

        {isGone && (
          <View style={styles.gone}>
            <View style={styles.reason}>
              <Text style={styles.reasonTitle}>{line}</Text>
              {note != null && <Text style={styles.note}>{note}</Text>}
            </View>

            <View style={styles.ways}>
              {wayOutLabel != null && (
                <Button
                  entrance="none"
                  label={wayOutLabel}
                  size="sm"
                  onPress={onTakeWayOut}
                />
              )}

              {state.kind == 'sold-out' &&
                onTellMe != null &&
                isWaitingForIt == false && (
                  <Button
                    entrance="none"
                    label={words.tellMe}
                    size="sm"
                    variant="outline"
                    onPress={onTellMe}
                  />
                )}
            </View>

            {isWaitingForIt && (
              <Text style={styles.note}>{words.willTell}</Text>
            )}
          </View>
        )}
      </CrossFade>
    </View>
  )
}

interface StockLineProps {
  line: string
  state: ChoiceState
}

function StockLine({ line, state }: StockLineProps) {
  const styles = useStyles(createStyles)
  const isReady = state.kind == 'available' || state.kind == 'few-left'

  return (
    <View style={styles.stock}>
      {isReady && (
        <View
          style={[styles.stockDot, state.kind == 'few-left' && styles.fewDot]}
        />
      )}
      <Text style={styles.note}>{line}</Text>
    </View>
  )
}

interface StateToWrite {
  words: ProductOptionsWords
  state: ChoiceState
  choiceName: string
  missingOption: string | null
}

function writeStateLine({
  words,
  state,
  choiceName,
  missingOption,
}: StateToWrite): string {
  switch (state.kind) {
    case 'incomplete':
      return words.notChosen.replace('{option}', missingOption ?? '')

    case 'available':
      return words.inStock

    case 'few-left':
      return words.fewLeft.replace('{count}', String(state.stock))

    case 'sold-out':
      return words.soldOut.replace('{choice}', choiceName)

    case 'not-made':
      return words.notMade.replace('{choice}', choiceName)
  }
}

function readNote(state: ChoiceState): string | undefined {
  if (state.kind == 'sold-out') {
    return state.variant.note
  }

  return undefined
}

// Green says "yes" in every design, light and dark.
const IN_STOCK_GREEN = '#2f9e63'
const FEW_LEFT_AMBER = '#d08a1d'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    toBuy: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: 12,
      rowGap: 4,
      minHeight: 44,
    },
    price: {
      color: design.foreground,
      fontSize: 24,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.6,
      lineHeight: 30,
    },
    stock: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    stockDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: IN_STOCK_GREEN,
    },
    fewDot: {
      backgroundColor: FEW_LEFT_AMBER,
    },
    note: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: Math.round(design.labelSize * 1.4),
    },
    gone: {
      gap: 12,
      padding: 14,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    reason: {
      gap: 2,
    },
    reasonTitle: {
      color: design.secondaryForeground,
      fontSize: design.labelSize + 1,
      fontWeight: '600',
      letterSpacing: -0.1,
      lineHeight: Math.round((design.labelSize + 1) * 1.4),
    },
    ways: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
  })

  return styles
}

prepareStyles(createStyles)

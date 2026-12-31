import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { prepareStyles, useDesign, useStyles } from '../design/touchmade'
import { Icon, type IconName } from '../icons/icon/icon'
import { CheckoutProblem } from './checkout-screen/problem'
import { ScreenRow } from './screen-row'

// What was chosen for one row, in the words of your app.
export interface CheckoutChoice {
  title: string
  line?: string
  // Instead of the usual sign, such as the logo of a card.
  sign?: ReactNode
}

interface CheckoutChoiceRowProps {
  choice: CheckoutChoice | null
  emptyTitle: string
  sign: IconName
  isMissing: boolean
  missingWords: string
  isLocked: boolean
  onPress: () => void
}

export function CheckoutChoiceRow({
  choice,
  emptyTitle,
  sign,
  isMissing,
  missingWords,
  isLocked,
  onPress,
}: CheckoutChoiceRowProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const usualSign = (
    <Icon color={design.foreground} height={22} name={sign} width={22} />
  )

  return (
    <View>
      <ScreenRow
        disabled={isLocked}
        line={choice?.line}
        sign={choice?.sign ?? usualSign}
        style={styles.row}
        title={choice?.title ?? emptyTitle}
        onPress={onPress}
      />
      {isMissing && (
        <View style={styles.problem}>
          <CheckoutProblem message={missingWords} />
        </View>
      )}
    </View>
  )
}

function createStyles() {
  const styles = StyleSheet.create({
    row: {
      minHeight: 68,
    },
    // Starts where the words of the row start.
    problem: {
      paddingBottom: 12,
      paddingStart: 38,
    },
  })

  return styles
}

prepareStyles(createStyles)

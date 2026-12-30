import { StyleSheet, View } from 'react-native'

import { useLocale } from '../design/locale'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { useCountDown, type WhatYouLoseProps } from './what-you-lose-parts'

export type { AccountLoss } from './what-you-lose-parts'

// One big number for each thing that goes with the account: "128 photos".
export function WhatYouLose({
  losses,
  progress,
  locale: passedLocale,
  style,
}: WhatYouLoseProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale(passedLocale)

  if (losses.length == 0) {
    return null
  }

  return (
    <View style={[styles.losses, style]}>
      {losses.map(function showLoss(loss) {
        return (
          <LossCount
            count={loss.count}
            key={loss.id}
            label={loss.label}
            locale={locale}
            progress={progress}
          />
        )
      })}
    </View>
  )
}

interface LossCountProps {
  count: number
  label: string
  locale: string | undefined
  progress: WhatYouLoseProps['progress']
}

function LossCount({ count, label, locale, progress }: LossCountProps) {
  const styles = useStyles(createStyles)
  const shownCount = useCountDown(count, progress)

  return (
    <View
      accessibilityLabel={`${count.toLocaleString(locale)} ${label}`}
      accessible
      style={styles.loss}
    >
      <Text
        style={[
          styles.count,
          shownCount != count && styles.countMoving,
          shownCount == 0 && styles.countGone,
        ]}
      >
        {shownCount.toLocaleString(locale)}
      </Text>
      <Text style={styles.lossLabel}>{label}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    losses: {
      gap: 6,
    },
    loss: {
      flexDirection: 'row',
      alignItems: 'baseline',
      flexWrap: 'wrap',
      columnGap: 10,
    },
    count: {
      color: design.foreground,
      fontSize: 40,
      fontWeight: '600',
      letterSpacing: -1.4,
      lineHeight: 48,
    },
    // Digits of one width, so the words beside them don't tremble.
    countMoving: {
      fontVariant: ['tabular-nums'],
    },
    countGone: {
      color: design.destructiveInk,
    },
    lossLabel: {
      color: design.mutedForeground,
      fontSize: 17,
      lineHeight: 24,
    },
  })

  return styles
}

prepareStyles(createStyles)

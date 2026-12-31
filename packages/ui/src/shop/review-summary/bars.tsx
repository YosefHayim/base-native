import { Pressable, StyleSheet, View } from 'react-native'
import { pickStarColors } from '../../choices/rating-stars/colors'
import { RatingStar } from '../../choices/rating-stars/star'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Progress } from '../../feedback/progress/progress'
import { usePointedAt } from '../../hooks/use-pointed-at'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Text } from '../../words-and-labels/text/text'
import {
  type ReviewCounts,
  readBarPercent,
  STAR_COUNTS,
  type StarCount,
} from './rules'

interface StarBarsProps {
  counts: ReviewCounts
  total: number
  chosenStars: StarCount | null
  color: string | undefined
  writeCount: (count: number) => string
  describeRow: (stars: StarCount) => string
  onPress: (stars: StarCount) => void
}

// One bar for each number of stars. A press shows only those reviews.
export function StarBars({
  counts,
  total,
  chosenStars,
  color,
  writeCount,
  describeRow,
  onPress,
}: StarBarsProps) {
  return (
    <View>
      {STAR_COUNTS.map(function drawRow(stars) {
        return (
          <StarBar
            color={color}
            count={writeCount(counts[stars])}
            isChosen={stars == chosenStars}
            isEmpty={counts[stars] == 0}
            isQuiet={chosenStars != null && stars != chosenStars}
            key={stars}
            percent={readBarPercent(counts[stars], total)}
            spokenLabel={describeRow(stars)}
            stars={stars}
            onPress={onPress}
          />
        )
      })}
    </View>
  )
}

interface StarBarProps {
  stars: StarCount
  count: string
  percent: number
  color: string | undefined
  spokenLabel: string
  isChosen: boolean
  // Another row is chosen.
  isQuiet: boolean
  isEmpty: boolean
  onPress: (stars: StarCount) => void
}

function StarBar({
  stars,
  count,
  percent,
  color,
  spokenLabel,
  isChosen,
  isQuiet,
  isEmpty,
  onPress,
}: StarBarProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const { isPointedAt, pointerParts } = usePointedAt()

  return (
    <Pressable
      {...pointerParts}
      accessibilityLabel={spokenLabel}
      accessibilityRole="button"
      aria-selected={isChosen}
      aria-disabled={isEmpty}
      aria-pressed={isChosen}
      disabled={isEmpty}
      style={[
        styles.row,
        isPointedAt && styles.pointedRow,
        isChosen && styles.chosenRow,
      ]}
      onPress={function filterByStars() {
        onPress(stars)
      }}
    >
      <Text style={[styles.stars, isQuiet && styles.quietWords]}>{stars}</Text>
      <View style={isQuiet && styles.quiet}>
        <RatingStar
          {...pickStarColors(color)}
          fill={1}
          isRightToLeft={isRightToLeft}
          side={13}
        />
      </View>
      <View
        aria-hidden={true}
        importantForAccessibility="no-hide-descendants"
        style={[styles.bar, isQuiet && styles.quiet]}
      >
        <Progress entrance="none" value={percent} />
      </View>
      <Text
        style={[
          styles.count,
          isQuiet && styles.quietWords,
          isChosen && styles.chosenCount,
        ]}
      >
        {count}
      </Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 44,
      marginHorizontal: -10,
      paddingHorizontal: 10,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    pointedRow: {
      backgroundColor: design.accent,
    },
    chosenRow: {
      backgroundColor: design.secondary,
    },
    stars: {
      minWidth: 10,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
      textAlign: 'center',
    },
    bar: {
      flex: 1,
      marginStart: 6,
    },
    count: {
      minWidth: 40,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      textAlign: 'right',
    },
    chosenCount: {
      color: design.foreground,
      fontWeight: '600',
    },
    quiet: {
      opacity: 0.4,
    },
    quietWords: {
      color: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)

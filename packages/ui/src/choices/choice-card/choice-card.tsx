import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  ChoiceCardBox,
  ChoiceCardEdge,
  type ChoiceCardGroupProps,
  ChoiceCardList,
  ChoiceCardMark,
  type ChoiceCardProps,
} from './choice-card-parts'

export type { Choice } from './choice-card-parts'

export function ChoiceCardGroup(props: ChoiceCardGroupProps) {
  const styles = useStyles(createStyles)

  return (
    <ChoiceCardList
      {...props}
      card={ChoiceCard}
      style={[styles.group, props.layout == 'grid' && styles.grid, props.style]}
    />
  )
}

function ChoiceCard(card: ChoiceCardProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { choice, isSingle, isDisabled } = card
  const isGrid = card.layout == 'grid'

  return (
    <ChoiceCardBox
      {...card}
      placeStyle={isGrid && styles.gridPlace}
      style={[styles.card, isGrid && styles.gridCard]}
    >
      <ChoiceCardEdge style={styles.chosenEdge} />

      <ChoiceCardMark
        boxStyle={[
          styles.mark,
          isSingle && styles.roundMark,
          isGrid && styles.gridMark,
          isDisabled && styles.faded,
        ]}
        fillStyle={[styles.markFill, isSingle && styles.roundMark]}
        penStyle={styles.pen}
        checkColor={design.primaryForeground}
        size={MARK_SIDE}
      />

      {choice.media != null && (
        <View style={isDisabled && styles.faded}>{choice.media}</View>
      )}

      <View style={[styles.words, isGrid && styles.gridWords]}>
        <Text style={[styles.title, isDisabled && styles.quiet]}>
          {choice.title}
        </Text>
        {choice.description != null && (
          <Text style={styles.description}>{choice.description}</Text>
        )}
        {isDisabled && choice.disabledReason != null && (
          <Text style={styles.reason}>{choice.disabledReason}</Text>
        )}
      </View>

      {choice.detail != null && (
        <View style={[styles.end, isGrid && styles.gridEnd]}>
          <Text style={[styles.detail, isDisabled && styles.quiet]}>
            {choice.detail}
          </Text>
          {choice.detailNote != null && (
            <Text style={styles.description}>{choice.detailNote}</Text>
          )}
        </View>
      )}
    </ChoiceCardBox>
  )
}

// The square, or circle, that holds the check.
const MARK_SIDE = 20

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      gap: 10,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    gridPlace: {
      flexGrow: 1,
      flexBasis: 100,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      padding: 14,
      borderRadius: design.radiusPanel,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    gridCard: {
      flexGrow: 1,
      flexDirection: 'column',
      gap: 10,
    },
    // Lies over the edge of a chosen card.
    chosenEdge: {
      position: 'absolute',
      top: -1,
      bottom: -1,
      start: -1,
      end: -1,
      borderRadius: design.radiusPanel,
      borderWidth: 2,
      borderColor: design.chosenControl,
    },
    mark: {
      width: MARK_SIDE,
      height: MARK_SIDE,
      borderRadius: Math.min(6, design.radiusMedium),
      borderWidth: 1,
      borderColor: design.emptyControl,
    },
    roundMark: {
      borderRadius: MARK_SIDE / 2,
    },
    gridMark: {
      position: 'absolute',
      top: 12,
      end: 12,
    },
    markFill: {
      position: 'absolute',
      top: -1,
      start: -1,
      width: MARK_SIDE,
      height: MARK_SIDE,
      borderRadius: Math.min(6, design.radiusMedium),
      backgroundColor: design.primary,
    },
    pen: {
      position: 'absolute',
      top: -1,
      start: -1,
      height: MARK_SIDE,
      overflow: 'hidden',
    },
    words: {
      flex: 1,
      gap: 2,
    },
    gridWords: {
      flex: 0,
      flexGrow: 1,
      flexBasis: 'auto',
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: 20,
      fontWeight: '600',
    },
    description: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    reason: {
      marginTop: 4,
      color: design.foreground,
      fontSize: 12,
      fontWeight: '500',
    },
    end: {
      alignItems: 'flex-end',
    },
    gridEnd: {
      alignItems: 'flex-start',
    },
    detail: {
      color: design.foreground,
      fontSize: design.titleSize,
      lineHeight: 20,
      fontWeight: '600',
      letterSpacing: -0.4,
      fontVariant: ['tabular-nums'],
    },
    faded: {
      opacity: design.disabledOpacity,
    },
    quiet: {
      color: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)

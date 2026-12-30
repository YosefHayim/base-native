import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  BubbleBox,
  type BubbleChoiceProps,
  LimitWords,
  useBubbleChoice,
} from './bubble-choice-parts'

export type { BubbleChoiceOption } from './bubble-choice-parts'

export function BubbleChoice(settings: BubbleChoiceProps) {
  const {
    label,
    choices,
    limit,
    showLabel = true,
    disabled = false,
    style,
    entrance,
  } = settings
  const styles = useStyles(createStyles)
  const picker = useBubbleChoice(settings)

  return (
    <Entrance preset={entrance} style={[styles.group, style]}>
      {(showLabel || limit != null) && (
        <View style={styles.heading}>
          {showLabel && <Text style={styles.label}>{label}</Text>}

          {limit != null && (
            <LimitWords
              count={picker.pickedValues.length}
              isRefused={picker.isRefused}
              limit={limit}
              words={picker.words}
              style={styles.limit}
              refusedStyle={styles.refusal}
            />
          )}
        </View>
      )}

      <View
        aria-label={label}
        onLayout={picker.measureWidth}
        role="group"
        style={styles.box}
      >
        <BubbleBox
          choices={choices}
          isDisabled={disabled}
          limit={limit ?? null}
          pickedValues={picker.pickedValues}
          width={picker.width}
          onPress={picker.pressBubble}
        />
      </View>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      width: '100%',
      gap: design.actionGap,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: design.dialogGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    limit: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    refusal: {
      color: design.foreground,
      fontWeight: '500',
    },
    box: {
      width: '100%',
    },
  })

  return styles
}

prepareStyles(createStyles)

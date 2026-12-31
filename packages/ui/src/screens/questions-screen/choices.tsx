import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { CheckIcon } from '../../icons/single/check-glyph'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import type { QuestionChoice, ScaleQuestion } from './rules'

interface OneChoiceProps {
  title: string
  choices: readonly QuestionChoice[]
  chosenId: string | undefined
  disabled: boolean
  onChoose: (choiceId: string) => void
}

// Whole rows to press. The app goes on by itself after a press.
export function OneChoice({
  title,
  choices,
  chosenId,
  disabled,
  onChoose,
}: OneChoiceProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessibilityLabel={title} accessibilityRole="radiogroup">
      {choices.map(function showChoice({ id, label, line, sign }, place) {
        const isChosen = id == chosenId
        let spokenLabel = label

        if (line != null) {
          spokenLabel = `${label}, ${line}`
        }

        return (
          <Pressable
            key={id}
            accessibilityLabel={spokenLabel}
            accessibilityRole="radio"
            aria-disabled={disabled}
            aria-checked={isChosen}
            disabled={disabled}
            style={function pickRowLook({ pressed }) {
              return [
                styles.row,
                place > 0 && styles.laterRow,
                pressed && styles.pressed,
              ]
            }}
            onPress={function choose() {
              onChoose(id)
            }}
          >
            {sign != null && <View style={styles.sign}>{sign}</View>}

            <View style={styles.rowWords}>
              <Text style={styles.rowLabel}>{label}</Text>
              {line != null && <Text style={styles.rowLine}>{line}</Text>}
            </View>

            <View style={[styles.mark, isChosen && styles.chosenMark]}>
              {isChosen && <ChosenSign />}
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}

interface ManyChoicesProps {
  title: string
  choices: readonly QuestionChoice[]
  chosenIds: readonly string[]
  disabled: boolean
  onToggle: (choiceId: string) => void
}

export function ManyChoices({
  title,
  choices,
  chosenIds,
  disabled,
  onToggle,
}: ManyChoicesProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessibilityLabel={title} role="group" style={styles.chips}>
      {choices.map(function showChoice({ id, label, sign }) {
        const isChosen = chosenIds.includes(id)

        return (
          <Pressable
            key={id}
            accessibilityLabel={label}
            accessibilityRole="checkbox"
            aria-disabled={disabled}
            aria-checked={isChosen}
            disabled={disabled}
            style={function pickChipLook({ pressed }) {
              return [
                styles.chip,
                isChosen && styles.chosenChip,
                pressed && styles.pressed,
              ]
            }}
            onPress={function toggle() {
              onToggle(id)
            }}
          >
            {/* The check takes the place of the sign, so the chip keeps its width. */}
            {sign != null && (
              <View style={styles.chipSign}>
                {isChosen && <ChosenSign />}
                {isChosen == false && sign}
              </View>
            )}
            <Text style={[styles.chipLabel, isChosen && styles.chosenLabel]}>
              {label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

interface ScaleChoiceProps {
  question: ScaleQuestion
  chosenStep: number | undefined
  disabled: boolean
  onChoose: (step: number) => void
}

export function ScaleChoice({
  question,
  chosenStep,
  disabled,
  onChoose,
}: ScaleChoiceProps) {
  const styles = useStyles(createStyles)
  const { title, steps: stepCount = 5, lowLabel, highLabel } = question

  const steps = Array.from({ length: stepCount }, function countUp(_, place) {
    return place + 1
  })

  return (
    <View
      accessibilityLabel={title}
      accessibilityRole="radiogroup"
      style={styles.scale}
    >
      <View style={styles.steps}>
        {steps.map(function showStep(step) {
          const isChosen = step == chosenStep
          let spokenLabel = String(step)

          if (step == 1 && lowLabel != null) {
            spokenLabel = `${step}, ${lowLabel}`
          }

          if (step == stepCount && highLabel != null) {
            spokenLabel = `${step}, ${highLabel}`
          }

          return (
            <Pressable
              key={step}
              accessibilityLabel={spokenLabel}
              accessibilityRole="radio"
              aria-disabled={disabled}
              aria-checked={isChosen}
              disabled={disabled}
              style={function pickStepLook({ pressed }) {
                return [
                  styles.step,
                  isChosen && styles.chosenChip,
                  pressed && styles.pressed,
                ]
              }}
              onPress={function choose() {
                onChoose(step)
              }}
            >
              <Text style={[styles.stepNumber, isChosen && styles.chosenLabel]}>
                {step}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <View aria-hidden style={styles.ends}>
        <Text style={styles.end}>{lowLabel}</Text>
        <Text style={[styles.end, styles.highEnd]}>{highLabel}</Text>
      </View>
    </View>
  )
}

function ChosenSign() {
  const design = useDesign()

  return (
    <Entrance preset="pop">
      <CheckIcon
        color={design.primaryForeground}
        height={16}
        strokeWidth={2.5}
        width={16}
      />
    </Entrance>
  )
}

const MARK_SIDE = 24

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingVertical: 10,
      borderTopWidth: 1,
      borderColor: design.transparent,
    },
    laterRow: {
      borderColor: design.border,
    },
    pressed: {
      opacity: 0.6,
    },
    sign: {
      width: 24,
      alignItems: 'center',
    },
    rowWords: {
      flex: 1,
      gap: 2,
    },
    rowLabel: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '500',
      lineHeight: 22,
    },
    rowLine: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    mark: {
      width: MARK_SIDE,
      height: MARK_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: MARK_SIDE / 2,
    },
    chosenMark: {
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    chip: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    chosenChip: {
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    chipSign: {
      width: 18,
      alignItems: 'center',
    },
    chipLabel: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 16,
      fontWeight: '500',
      lineHeight: 22,
    },
    chosenLabel: {
      color: design.primaryForeground,
    },
    scale: {
      gap: 12,
    },
    steps: {
      flexDirection: 'row',
      gap: 8,
    },
    step: {
      flex: 1,
      height: 60,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    stepNumber: {
      color: design.foreground,
      fontSize: 20,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    ends: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 24,
    },
    end: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    highEnd: {
      textAlign: 'right',
    },
  })

  return styles
}

prepareStyles(createStyles)

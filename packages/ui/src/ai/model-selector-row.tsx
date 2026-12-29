import type { ComponentProps } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { usePointedAt } from '../hooks/use-pointed-at'
import { CheckMark } from '../icons/check-mark'
import { Icon, type IconName } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import {
  type AiModel,
  MOST_SCORE,
  type ModelScore,
} from './model-selector-rules'
import type { ModelSelectorWords } from './model-selector-words'

interface ModelRowProps extends ComponentProps<typeof Pressable> {
  model: AiModel
  isChosen: boolean
  words: ModelSelectorWords
}

export function ModelRow({
  model,
  isChosen,
  words,
  ...radioParts
}: ModelRowProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const { isPointedAt, pointerParts } = usePointedAt()
  const isGone = model.unavailable != null

  return (
    <Pressable
      {...pointerParts}
      {...radioParts}
      accessibilityLabel={describeModel(model, words)}
      accessibilityState={{ checked: isChosen, disabled: isGone }}
      disabled={isGone}
      style={[
        looks.row,
        isPointedAt && looks.pointedRow,
        isChosen && looks.chosenRow,
      ]}
    >
      <View style={looks.words}>
        <View style={looks.nameLine}>
          <Text style={[looks.name, isGone && looks.quietName]}>
            {model.name}
          </Text>
          {model.badge != null && (
            <Text style={looks.badge}>{model.badge}</Text>
          )}
        </View>
        <Text style={looks.description}>{model.description}</Text>
        {isGone && (
          <View style={looks.reason}>
            <Icon
              color={design.foreground}
              height={13}
              name="clock"
              width={13}
            />
            <Text style={looks.reasonWords}>{model.unavailable}</Text>
          </View>
        )}
      </View>

      <View style={[looks.meters, isGone && looks.quietMeters]}>
        <Meter icon="bolt" score={model.speed} />
        <Meter icon="coins" score={model.cost} />
      </View>

      <View style={looks.check}>
        {isChosen && <CheckMark color={design.primaryInk} />}
      </View>
    </Pressable>
  )
}

function describeModel(model: AiModel, words: ModelSelectorWords): string {
  const parts = [
    model.name,
    model.badge,
    model.description,
    words.speed.replace('{score}', String(model.speed)),
    words.cost.replace('{score}', String(model.cost)),
    model.unavailable,
  ]

  return parts.filter(Boolean).join(', ')
}

interface MeterProps {
  icon: IconName
  score: ModelScore
}

const SCORES: readonly ModelScore[] = [1, 2, 3, MOST_SCORE]

function Meter({ icon, score }: MeterProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.meter}>
      <Icon color={design.mutedForeground} height={13} name={icon} width={13} />
      <View style={looks.steps}>
        {SCORES.map(function drawStep(step) {
          return (
            <View
              key={step}
              style={[looks.step, step <= score && looks.filledStep]}
            />
          )
        })}
      </View>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 56,
      paddingStart: 12,
      paddingEnd: 8,
      paddingVertical: 9,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      ...drawInsideRing(design.radiusLarge, 2),
    },
    pointedRow: {
      backgroundColor: design.accent,
    },
    chosenRow: {
      backgroundColor: design.secondary,
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 1,
    },
    nameLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize + 1,
      fontWeight: '600',
      letterSpacing: -0.15,
      lineHeight: Math.round((design.labelSize + 1) * 1.4),
    },
    quietName: {
      color: design.mutedForeground,
    },
    badge: {
      overflow: 'hidden',
      paddingHorizontal: 6,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      color: design.mutedForeground,
      fontSize: 11,
      fontWeight: '500',
      lineHeight: 16,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: Math.round((design.labelSize - 1) * 1.4),
    },
    reason: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingTop: 3,
    },
    reasonWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
      lineHeight: Math.round((design.labelSize - 1) * 1.4),
    },
    meters: {
      gap: 5,
    },
    quietMeters: {
      opacity: 0.45,
    },
    meter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    steps: {
      flexDirection: 'row',
      gap: 2,
    },
    step: {
      width: 6,
      height: 6,
      borderRadius: 2,
      backgroundColor: design.switchTrack,
      opacity: 0.7,
    },
    filledStep: {
      backgroundColor: design.foreground,
      opacity: 1,
    },
    check: {
      width: 16,
      height: 16,
    },
  })

  return looks
}

prepareLooks(describeLooks)

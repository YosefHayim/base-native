import { StyleSheet, View } from 'react-native'

import { Button } from '../buttons/button'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { WarningIcon } from '../icons/single/warning-glyph'
import { Text } from '../words-and-labels/text'
import {
  ModelButton,
  ModelList,
  ModelPanel,
  ModelSelectorBox,
  type ModelSelectorProps,
  type ModelSelectorState,
  ModelThinkingChoice,
  useModelSelector,
} from './model-selector-parts'
import { type AiModel, findSubstitute } from './model-selector-rules'
import { ThinkingBars } from './model-selector-thinking'

export type {
  AiModel,
  ModelChoice,
  ModelScore,
  ModelThinking,
  ThinkingLevel,
} from './model-selector-rules'

export function ModelSelector(settings: ModelSelectorProps) {
  const {
    compact = false,
    side = 'top',
    align = 'start',
    disabled = false,
    style,
    entrance,
  } = settings
  const design = useDesign()
  const styles = useStyles(createStyles)
  const selector = useModelSelector(settings)
  const { words, model, thinking } = selector

  if (model == null) {
    return null
  }

  const isGone = model.unavailable != null

  return (
    <ModelSelectorBox entrance={entrance} style={[styles.outside, style]}>
      <ModelButton
        disabled={disabled}
        disabledStyle={styles.disabled}
        pressedStyle={styles.pressedButton}
        selector={selector}
        style={styles.button}
      >
        {isGone && <WarningIcon width={15} />}
        <Text numberOfLines={1} style={styles.modelName}>
          {model.name}
        </Text>
        {thinking != null && isGone == false && compact && (
          <ThinkingBars level={thinking.level} />
        )}
        {thinking != null && isGone == false && compact == false && (
          <Text numberOfLines={1} style={styles.thinkingName}>
            {words[thinking.level]}
          </Text>
        )}
        <ChevronDownIcon color={design.mutedForeground} width={14} />
      </ModelButton>

      <ModelPanel
        align={align}
        selector={selector}
        side={side}
        style={styles.panel}
      >
        {isGone && <GoneModel goneModel={model} selector={selector} />}

        <ModelList selector={selector} />

        <ModelThinkingChoice selector={selector} style={styles.thinking} />
      </ModelPanel>
    </ModelSelectorBox>
  )
}

interface GoneModelProps {
  goneModel: AiModel
  selector: ModelSelectorState
}

// The chosen model went away. Says why, and offers the one most like it.
function GoneModel({ goneModel, selector }: GoneModelProps) {
  const styles = useStyles(createStyles)
  const { words, models, chooseModel } = selector
  const substitute = findSubstitute(models, goneModel)

  return (
    <View style={styles.gone}>
      <View style={styles.goneWords}>
        <Text style={styles.goneTitle}>
          {words.notAvailable.replace('{model}', goneModel.name)}
        </Text>
        <Text style={styles.goneReason}>{goneModel.unavailable}</Text>
      </View>

      {substitute != null && (
        <Button
          entrance="none"
          label={words.takeInstead.replace('{model}', substitute.name)}
          size="sm"
          onPress={function takeSubstitute() {
            chooseModel(substitute.id)
          }}
        />
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 32,
      maxWidth: '100%',
      paddingStart: 10,
      paddingEnd: 8,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    pressedButton: {
      backgroundColor: design.secondary,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    modelName: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      letterSpacing: -0.1,
    },
    thinkingName: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    panel: {
      width: 320,
      padding: 6,
    },
    thinking: {
      marginTop: 6,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    gone: {
      gap: 10,
      marginBottom: 6,
      padding: 12,
      alignItems: 'flex-start',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    goneWords: {
      gap: 1,
    },
    goneTitle: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: Math.round(design.labelSize * 1.4),
    },
    goneReason: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: Math.round((design.labelSize - 1) * 1.4),
    },
  })

  return styles
}

prepareStyles(createStyles)

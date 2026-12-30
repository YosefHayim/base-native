import { useRef, useState } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useOwnValue } from '../hooks/use-own-value'
import { useRadioKeys } from '../hooks/use-radio-keys'
import { useWords } from '../hooks/use-words'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { WarningIcon } from '../icons/single/warning-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import type { PanelAlign, PanelSide } from '../overlays/floating-panel-rules'
import { Text } from '../words-and-labels/text'
import { ModelRow } from './model-selector-row'
import {
  type AiModel,
  findModel,
  findSubstitute,
  type ModelChoice,
  pickThinking,
  type ThinkingLevel,
} from './model-selector-rules'
import { ThinkingBars, ThinkingChoice } from './model-selector-thinking'
import {
  englishModelSelectorWords,
  type ModelSelectorWords,
} from './model-selector-words'

export type {
  AiModel,
  ModelChoice,
  ModelScore,
  ModelThinking,
  ThinkingLevel,
} from './model-selector-rules'

interface ModelSelectorProps {
  models: readonly AiModel[]
  value?: ModelChoice
  defaultValue?: ModelChoice
  onValueChange?: (choice: ModelChoice) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  // Draws the thinking time instead of naming it, for a narrow chat field.
  compact?: boolean
  // Over the button, as in a chat field at the bottom of the screen.
  side?: PanelSide
  align?: PanelAlign
  disabled?: boolean
  words?: SomeWords<ModelSelectorWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function ModelSelector({
  models,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  compact = false,
  side = 'top',
  align = 'start',
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: ModelSelectorProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const words = useWords(
    'modelSelector',
    englishModelSelectorWords,
    passedWords,
  )
  const buttonRef = useRef<ViewInstance | null>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const [choice, changeChoice] = useOwnValue(
    value,
    function readFirstChoice() {
      return defaultValue ?? { modelId: models[0]?.id ?? '', thinking: null }
    },
    onValueChange,
  )

  // Somebody who wants deep thinking still wants it after a visit to a model
  // that can't think.
  const [wishedLevel, setWishedLevel] = useState<ThinkingLevel>(
    choice.thinking ?? 'balanced',
  )

  const readRadioParts = useRadioKeys({
    ids: listOpenModelIds(models),
    chosenId: choice.modelId,
    onChoose: chooseModel,
  })

  const model = findModel(models, choice.modelId) ?? models[0]

  if (model == null) {
    return null
  }

  const isGone = model.unavailable != null
  const thinking = pickThinking(model, choice.thinking ?? wishedLevel)

  function takeChoice(nextChoice: ModelChoice) {
    vibrate('tick')
    changeChoice(nextChoice)
  }

  function chooseModel(modelId: string) {
    const nextModel = findModel(models, modelId)

    if (nextModel == null || modelId == choice.modelId) {
      return
    }

    const nextThinking = pickThinking(nextModel, wishedLevel)

    takeChoice({ modelId, thinking: nextThinking?.level ?? null })
  }

  function chooseThinking(level: ThinkingLevel) {
    setWishedLevel(level)
    takeChoice({ modelId: choice.modelId, thinking: level })
  }

  const thinkingName = thinking && words[thinking.level]
  let state = thinkingName

  if (model.unavailable != null) {
    state = model.unavailable
  }

  const spokenParts = [words.chosenModel.replace('{model}', model.name), state]

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <Pressable
        accessibilityLabel={spokenParts.filter(Boolean).join(', ')}
        accessibilityRole="button"
        aria-disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup={pickDialogPopup()}
        disabled={disabled}
        hitSlop={{ top: TOUCH_MARGIN, bottom: TOUCH_MARGIN }}
        ref={buttonRef}
        style={function pickButtonLook({ pressed }) {
          return [
            styles.button,
            (pressed || isOpen) && styles.pressedButton,
            disabled && styles.disabled,
          ]
        }}
        onPress={function toggleList() {
          changeOpen(isOpen == false)
        }}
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
            {thinkingName}
          </Text>
        )}
        <ChevronDownIcon color={design.mutedForeground} width={14} />
      </Pressable>

      <FloatingPanel
        align={align}
        anchorRef={buttonRef}
        canShrink={true}
        isOpen={isOpen}
        keys="dialog"
        label={words.model}
        scrolls={true}
        side={side}
        style={styles.panel}
        onClose={function closeList() {
          changeOpen(false)
        }}
      >
        {isGone && (
          <GoneModel
            goneModel={model}
            models={models}
            words={words}
            onChoose={chooseModel}
          />
        )}

        <View accessibilityLabel={words.model} role="radiogroup">
          {models.map(function drawModel(listedModel) {
            return (
              <ModelRow
                {...readRadioParts(listedModel.id)}
                isChosen={listedModel.id == model.id}
                key={listedModel.id}
                model={listedModel}
                words={words}
                onPress={function choose() {
                  chooseModel(listedModel.id)
                }}
              />
            )
          })}
        </View>

        {canSomeModelThink(models) && isGone == false && (
          <View style={styles.thinking}>
            <ThinkingChoice
              chosenThinking={thinking}
              model={model}
              words={words}
              onChoose={chooseThinking}
            />
          </View>
        )}
      </FloatingPanel>
    </Entrance>
  )
}

interface GoneModelProps {
  goneModel: AiModel
  models: readonly AiModel[]
  words: ModelSelectorWords
  onChoose: (modelId: string) => void
}

// The chosen model went away. Says why, and offers the one most like it.
function GoneModel({ goneModel, models, words, onChoose }: GoneModelProps) {
  const styles = useStyles(createStyles)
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
            onChoose(substitute.id)
          }}
        />
      )}
    </View>
  )
}

function listOpenModelIds(models: readonly AiModel[]): string[] {
  const openModels = models.filter(function isOpen(model) {
    return model.unavailable == null
  })

  return openModels.map(function readId(model) {
    return model.id
  })
}

function canSomeModelThink(models: readonly AiModel[]): boolean {
  return models.some(function canThink({ thinking = [] }) {
    return thinking.length > 0
  })
}

function pickDialogPopup() {
  if (Platform.OS == 'web') {
    return 'dialog'
  }

  return undefined
}

// The button is 32 high, and a finger needs 44.
const TOUCH_MARGIN = 6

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

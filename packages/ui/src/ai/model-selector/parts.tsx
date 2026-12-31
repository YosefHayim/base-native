// How a model selector works. How it looks is in model-selector.tsx.
import { type ReactNode, type RefObject, useRef, useState } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useOwnValue } from '../hooks/use-own-value'
import { useRadioKeys } from '../hooks/use-radio-keys'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import type { PanelAlign, PanelSide } from '../overlays/floating-panel-rules'
import { ModelRow } from './model-selector-row'
import {
  type AiModel,
  findModel,
  type ModelChoice,
  pickThinking,
  type ThinkingLevel,
} from './model-selector-rules'
import { ThinkingChoice } from './model-selector-thinking'
import {
  englishModelSelectorWords,
  type ModelSelectorWords,
} from './model-selector-words'

export interface ModelSelectorProps {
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

export type ModelSelectorState = ReturnType<typeof useModelSelector>

interface ModelSelectorBoxProps {
  entrance: EntrancePreset | undefined
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ModelButtonProps {
  selector: ModelSelectorState
  disabled: boolean
  style: StyleProp<ViewStyle>
  // While pressed, and while the list is open.
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface ModelPanelProps {
  selector: ModelSelectorState
  side: PanelSide
  align: PanelAlign
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ModelListProps {
  selector: ModelSelectorState
}

interface ModelThinkingProps {
  selector: ModelSelectorState
  style: StyleProp<ViewStyle>
}

// The button is 32 high, and a finger needs 44.
const TOUCH_MARGIN = 6

export function useModelSelector({
  models,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  words: passedWords,
}: ModelSelectorProps) {
  const vibrate = useVibration()
  const words = useWords(
    'modelSelector',
    englishModelSelectorWords,
    passedWords,
  )
  const buttonRef: RefObject<ViewInstance | null> = useRef(null)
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
  let thinking: ReturnType<typeof pickThinking> = null

  if (model != null) {
    thinking = pickThinking(model, choice.thinking ?? wishedLevel)
  }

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

  return {
    words,
    models,
    model,
    thinking,
    buttonRef,
    isOpen,
    changeOpen,
    readRadioParts,
    chooseModel,
    chooseThinking,
  }
}

export function ModelSelectorBox({
  entrance,
  style,
  children,
}: ModelSelectorBoxProps) {
  return (
    <Entrance preset={entrance} style={style}>
      {children}
    </Entrance>
  )
}

export function ModelButton({
  selector,
  disabled,
  style,
  pressedStyle,
  disabledStyle,
  children,
}: ModelButtonProps) {
  const { words, model, thinking, isOpen, changeOpen, buttonRef } = selector
  let state: string | undefined

  if (thinking != null) {
    state = words[thinking.level]
  }

  if (model?.unavailable != null) {
    state = model.unavailable
  }

  const chosenModel = words.chosenModel.replace('{model}', model?.name ?? '')
  const spokenParts = [chosenModel, state]

  return (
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
          style,
          (pressed || isOpen) && pressedStyle,
          disabled && disabledStyle,
        ]
      }}
      onPress={function toggleList() {
        changeOpen(isOpen == false)
      }}
    >
      {children}
    </Pressable>
  )
}

export function ModelPanel({
  selector,
  side,
  align,
  style,
  children,
}: ModelPanelProps) {
  return (
    <FloatingPanel
      align={align}
      anchorRef={selector.buttonRef}
      canShrink={true}
      isOpen={selector.isOpen}
      keys="dialog"
      label={selector.words.model}
      scrolls={true}
      side={side}
      style={style}
      onClose={function closeList() {
        selector.changeOpen(false)
      }}
    >
      {children}
    </FloatingPanel>
  )
}

export function ModelList({ selector }: ModelListProps) {
  const { words, models, model, readRadioParts, chooseModel } = selector

  return (
    <View accessibilityLabel={words.model} role="radiogroup">
      {models.map(function drawModel(listedModel) {
        return (
          <ModelRow
            {...readRadioParts(listedModel.id)}
            isChosen={listedModel.id == model?.id}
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
  )
}

// How long the chosen model may think. Left out when no model can.
export function ModelThinkingChoice({ selector, style }: ModelThinkingProps) {
  const { words, models, model, thinking, chooseThinking } = selector

  if (model == null || model.unavailable != null) {
    return null
  }

  if (canSomeModelThink(models) == false) {
    return null
  }

  return (
    <View style={style}>
      <ThinkingChoice
        chosenThinking={thinking}
        model={model}
        words={words}
        onChoose={chooseThinking}
      />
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

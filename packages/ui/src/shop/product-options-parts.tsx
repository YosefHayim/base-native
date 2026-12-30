import { type ReactNode, useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import type { Choice } from '../choices/choice-card'
import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { writeMoney } from './money-text'
import type { ProductGuide } from './product-options-guide'
import {
  findWayOut,
  listMissingOptions,
  type ProductChoice,
  type ProductOptionValue,
  type ProductVariant,
  readChoiceState,
  readPrice,
  readPriceDifference,
  readValueState,
  type ValueState,
  writeChoice,
} from './product-options-rules'
import type { ShownValue } from './product-options-values'
import {
  englishProductOptionsWords,
  type ProductOptionsWords,
} from './product-options-words'

export type ProductOptionLayout = 'swatches' | 'chips' | 'cards'

export interface ProductValue extends ProductOptionValue {
  // The color of a round swatch.
  swatch?: string
  // One line in a card.
  description?: string
  // Shown above the options while this value is chosen.
  picture?: ReactNode
}

export interface ProductOption {
  id: string
  label: string
  values: readonly ProductValue[]
  // Without one, colors are swatches and everything else is chips.
  layout?: ProductOptionLayout
  // The table behind "Size help".
  guide?: ProductGuide
}

export interface ProductOptionsProps {
  options: readonly ProductOption[]
  // Everything the shop makes. What isn't in here can't be bought.
  variants: readonly ProductVariant[]
  currency: string
  locale?: string
  value?: ProductChoice
  defaultValue?: ProductChoice
  // The variant is null until everything is chosen, and where it isn't made.
  onValueChange?: (
    choice: ProductChoice,
    variant: ProductVariant | null,
  ) => void
  // Adds "Tell me when it's back" to what is sold out.
  onTellMe?: (variant: ProductVariant) => void
  words?: SomeWords<ProductOptionsWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const NOTHING_CHOSEN: ProductChoice = {}

// What is chosen, what it costs and what can still be chosen.
export function useProductOptions({
  options,
  variants,
  currency,
  locale: passedLocale,
  value,
  defaultValue = NOTHING_CHOSEN,
  onValueChange,
  onTellMe,
  words: passedWords,
}: ProductOptionsProps) {
  const words = useWords(
    'productOptions',
    englishProductOptionsWords,
    passedWords,
  )
  const locale = useLocale(passedLocale)
  const vibrate = useVibration()
  const [choice, setChoice] = useOwnValue(value, defaultValue)
  const [lastPressedId, setLastPressedId] = useState<string | null>(null)
  const [awaitedNames, setAwaitedNames] = useState<readonly string[]>([])

  const choiceName = writeChoice(options, choice)
  const state = readChoiceState({ options, variants, choice })
  const [missingOption] = listMissingOptions(options, choice)
  const wayOut = findWayOut({
    options,
    variants,
    choice,
    keptOptionId: lastPressedId ?? options[0]?.id ?? '',
  })
  const wayOutName = wayOut && writeChoice(options, wayOut.choice)

  function writeAmount(cents: number, hasPlus = false) {
    return writeMoney({ cents, currency, locale, hasPlus })
  }

  function takeChoice(nextChoice: ProductChoice) {
    const nextState = readChoiceState({
      options,
      variants,
      choice: nextChoice,
    })

    vibrate('tick')
    setChoice(nextChoice)

    if (nextState.kind == 'incomplete' || nextState.kind == 'not-made') {
      onValueChange?.(nextChoice, null)
      return
    }

    onValueChange?.(nextChoice, nextState.variant)
  }

  function chooseValue(optionId: string, valueId: string) {
    setLastPressedId(optionId)

    if (choice[optionId] != valueId) {
      takeChoice({ ...choice, [optionId]: valueId })
    }
  }

  function takeWayOut() {
    if (wayOut != null) {
      takeChoice(wayOut.choice)
    }
  }

  function askForNews() {
    if (state.kind == 'sold-out') {
      setAwaitedNames([...awaitedNames, choiceName])
      onTellMe?.(state.variant)
    }
  }

  function writePrice() {
    const priceOfChoice = readPrice(variants, choice)

    if (priceOfChoice == null) {
      return null
    }

    const amount = writeAmount(priceOfChoice.price)

    if (priceOfChoice.isLowest) {
      return words.from.replace('{price}', amount)
    }

    return amount
  }

  function writePriceDifference(optionId: string, valueId: string) {
    const difference = readPriceDifference({
      variants,
      choice,
      optionId,
      valueId,
    })

    if (difference == null || difference == 0) {
      return undefined
    }

    return writeAmount(difference, true)
  }

  function readGroup(option: ProductOption) {
    return {
      option,
      words,
      chosenId: choice[option.id] ?? null,
      readState: function readState(valueId: string) {
        return readValueState({
          variants,
          choice,
          optionId: option.id,
          valueId,
        })
      },
      writeDifference: function writeDifference(valueId: string) {
        return writePriceDifference(option.id, valueId)
      },
      onChoose: function choose(valueId: string) {
        chooseValue(option.id, valueId)
      },
    }
  }

  return {
    readGroup,
    pictured: findPicturedValue(options, choice),
    status: {
      choiceName,
      hasChosen: lastPressedId != null,
      isWaitingForIt: awaitedNames.includes(choiceName),
      missingOption: missingOption?.label ?? null,
      price: writePrice(),
      state,
      wayOutName,
      words,
      onTakeWayOut: takeWayOut,
      onTellMe: onTellMe && askForNews,
    },
  }
}

export function pickLayout({
  layout,
  values,
}: ProductOption): ProductOptionLayout {
  if (layout != null) {
    return layout
  }

  const areColors = values.every(function hasSwatch(value) {
    return value.swatch != null
  })

  if (areColors) {
    return 'swatches'
  }

  return 'chips'
}

interface CardToWrite {
  value: ProductValue
  state: ValueState
  difference: string | undefined
  words: ProductOptionsWords
}

export function writeChoiceCard({
  value,
  state,
  difference,
  words,
}: CardToWrite): Choice {
  const card: Choice = { id: value.id, title: value.label }

  if (value.description != null) {
    card.description = value.description
  }

  if (state == 'sold-out') {
    card.description = words.soldOutValue
    return card
  }

  if (state == 'not-made') {
    card.description = words.notMadeValue
    return card
  }

  if (difference != null) {
    card.detail = difference
  }

  return card
}

interface ValueToDescribe {
  value: ProductValue
  state: ValueState
  words: ProductOptionsWords
}

// A swatch or a chip, with what a screen reader says about it.
export function describeShownValue({
  value,
  state,
  words,
}: ValueToDescribe): ShownValue {
  return {
    id: value.id,
    label: value.label,
    spokenLabel: writeSpokenLabel(value.label, state, words),
    swatch: value.swatch,
    state,
  }
}

function writeSpokenLabel(
  label: string,
  state: ValueState,
  words: ProductOptionsWords,
): string {
  switch (state) {
    case 'available':
      return label

    case 'sold-out':
      return words.valueSoldOut.replace('{value}', label)

    case 'not-made':
      return words.valueNotMade.replace('{value}', label)
  }
}

// The first picture stands there before anything is chosen.
function findPicturedValue(
  options: readonly ProductOption[],
  choice: ProductChoice,
): ProductValue | null {
  let firstPictured: ProductValue | null = null

  for (const option of options) {
    for (const value of option.values) {
      if (value.picture != null) {
        if (choice[option.id] == value.id) {
          return value
        }

        firstPictured ??= value
      }
    }
  }

  return firstPictured
}

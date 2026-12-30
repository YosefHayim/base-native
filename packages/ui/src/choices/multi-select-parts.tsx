// How a multi select works. How it looks is in multi-select.tsx.
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  type KeyDownEvent,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import { Text } from '../words-and-labels/text'
import { ChosenChips } from './multi-select-chips'
import { type MultiSelectWords, OptionList } from './multi-select-list'
import type { MultiSelectOption } from './multi-select-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    multiSelect: MultiSelectWords
  }
}

export interface MultiSelectProps {
  label: string
  options: readonly MultiSelectOption[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (values: readonly string[]) => void
  placeholder?: string
  limit?: number
  showSearch?: boolean
  showSelectAll?: boolean
  disabled?: boolean
  invalid?: boolean
  words?: SomeWords<MultiSelectWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface MultiSelectRootProps extends MultiSelectProps {
  children: ReactNode
}

interface MultiSelectBoxProps {
  boxStyle: ViewStyle
  openStyle: ViewStyle
  invalidStyle: ViewStyle
  disabledStyle: ViewStyle
  buttonStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface MultiSelectCaptionProps {
  style: StyleProp<TextStyle>
}

interface MultiSelectHintProps {
  placeStyle: StyleProp<ViewStyle>
  style: StyleProp<TextStyle>
}

interface MultiSelectListProps {
  leastWidth: number
}

interface MultiSelectState {
  label: string
  options: readonly MultiSelectOption[]
  chosenValues: readonly string[]
  chosenOptions: readonly MultiSelectOption[]
  changeValues: (values: readonly string[]) => void
  removeValue: (removedValue: string) => void
  placeholder: string
  limit: number | undefined
  showSearch: boolean
  showSelectAll: boolean
  isDisabled: boolean
  isInvalid: boolean
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  words: MultiSelectWords
  frame: RefObject<ViewInstance | null>
  field: RefObject<ViewInstance | null>
}

const NOTHING_CHOSEN: readonly string[] = []

const englishWords = {
  selectAll: 'Select all',
  clearAll: 'Clear all',
  nothingFound: 'Nothing found',
  chosenCount(count: number, limit: number | null) {
    if (limit == null) {
      return `${count} chosen`
    }

    return `${count} of ${limit} chosen`
  },
  remove(label: string) {
    return `Remove ${label}`
  },
}

const SharedMultiSelect = createContext<MultiSelectState | null>(null)

export function MultiSelectRoot({
  label,
  options,
  value,
  defaultValue = NOTHING_CHOSEN,
  onValueChange,
  placeholder = '',
  limit,
  showSearch = true,
  showSelectAll = true,
  disabled = false,
  invalid = false,
  words: passedWords,
  style,
  entrance,
  children,
}: MultiSelectRootProps) {
  const frame = useRef<ViewInstance>(null)
  const field = useRef<ViewInstance>(null)
  const [chosenValues, changeValues] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [isOpen, setIsOpen] = useState(false)
  const words = useWords('multiSelect', englishWords, passedWords)
  const chosenOptions = listChosenOptions(chosenValues, options)

  function removeValue(removedValue: string) {
    changeValues(
      chosenValues.filter(function isKept(chosenValue) {
        return chosenValue != removedValue
      }),
    )
  }

  const state: MultiSelectState = {
    label,
    options,
    chosenValues,
    chosenOptions,
    changeValues,
    removeValue,
    placeholder,
    limit,
    showSearch,
    showSelectAll,
    isDisabled: disabled,
    isInvalid: invalid,
    isOpen,
    setIsOpen,
    words,
    frame,
    field,
  }

  return (
    <Entrance preset={entrance} style={style}>
      <SharedMultiSelect value={state}>{children}</SharedMultiSelect>
    </Entrance>
  )
}

// The label above the box. The button says it, so it is not read twice.
export function MultiSelectCaption({ style }: MultiSelectCaptionProps) {
  const { label } = useMultiSelect()

  return (
    <Text aria-hidden={true} style={style}>
      {label}
    </Text>
  )
}

// The box, with the button that opens the list.
export function MultiSelectBox({
  boxStyle,
  openStyle,
  invalidStyle,
  disabledStyle,
  buttonStyle,
  children,
}: MultiSelectBoxProps) {
  const {
    label,
    chosenValues,
    chosenOptions,
    removeValue,
    isDisabled,
    isInvalid,
    isOpen,
    setIsOpen,
    frame,
    field,
  } = useMultiSelect()

  const chosenNames = chosenOptions
    .map(function toLabel(option) {
      return option.label
    })
    .join(', ')

  function toggleList() {
    setIsOpen(isOpen == false)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const lastValue = chosenValues.at(-1)

    switch (event.nativeEvent.key) {
      case 'ArrowDown':
        event.preventDefault()
        setIsOpen(true)
        return

      case 'Escape':
        setIsOpen(false)
        return

      case 'Backspace':
        if (lastValue != null) {
          removeValue(lastValue)
        }
    }
  }

  const boxLook = [boxStyle]

  if (isOpen) {
    boxLook.push(openStyle)
  }

  if (isInvalid) {
    boxLook.push(invalidStyle)
  }

  if (isDisabled) {
    boxLook.push(disabledStyle)
  }

  return (
    <View ref={frame} collapsable={false} style={boxLook}>
      <Pressable
        ref={field}
        accessibilityLabel={label}
        accessibilityRole="button"
        aria-disabled={isDisabled}
        aria-expanded={isOpen}
        aria-valuetext={chosenNames}
        disabled={isDisabled}
        onKeyDown={handleKeyDown}
        onPress={toggleList}
        style={buttonStyle}
      />

      {children}
    </View>
  )
}

// The placeholder, while nothing is chosen.
export function MultiSelectHint({ placeStyle, style }: MultiSelectHintProps) {
  const { chosenOptions, placeholder } = useMultiSelect()

  if (chosenOptions.length > 0) {
    return null
  }

  // On Android only a View lets a press through to the button below.
  return (
    <View pointerEvents="none" style={placeStyle}>
      <Text numberOfLines={1} style={style}>
        {placeholder}
      </Text>
    </View>
  )
}

export function MultiSelectChips() {
  const { chosenOptions, isDisabled, words, removeValue } = useMultiSelect()

  if (chosenOptions.length == 0) {
    return null
  }

  return (
    <ChosenChips
      chosenOptions={chosenOptions}
      disabled={isDisabled}
      removeLabel={words.remove}
      onRemove={removeValue}
    />
  )
}

export function MultiSelectList({ leastWidth }: MultiSelectListProps) {
  const {
    label,
    options,
    chosenValues,
    changeValues,
    limit,
    showSearch,
    showSelectAll,
    isOpen,
    setIsOpen,
    words,
    frame,
    field,
  } = useMultiSelect()
  const hasRoomForAll = limit == null || limit >= options.length

  function closeList() {
    setIsOpen(false)
    field.current?.focus()
  }

  return (
    <FloatingPanel
      anchorRef={frame}
      canShrink
      isAsWideAsAnchor
      isOpen={isOpen}
      keys="dialog"
      leastWidth={leastWidth}
      openerRef={field}
      onClose={closeList}
    >
      <OptionList
        chosenValues={chosenValues}
        label={label}
        words={words}
        limit={limit ?? null}
        options={options}
        showSearch={showSearch}
        showSelectAll={showSelectAll && hasRoomForAll}
        onChosenChange={changeValues}
      />
    </FloatingPanel>
  )
}

function useMultiSelect() {
  const state = useContext(SharedMultiSelect)

  if (state == null) {
    throw new Error('The pieces of a MultiSelect must sit inside it')
  }

  return state
}

// A value that the list doesn't know shows as it is, so nothing chosen hides.
function listChosenOptions(
  chosenValues: readonly string[],
  options: readonly MultiSelectOption[],
): readonly MultiSelectOption[] {
  return chosenValues.map(function toOption(chosenValue) {
    const knownOption = options.find(function hasValue(option) {
      return option.value == chosenValue
    })

    return knownOption ?? { value: chosenValue, label: chosenValue }
  })
}

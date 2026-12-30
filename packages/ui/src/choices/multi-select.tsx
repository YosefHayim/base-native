import { useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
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

interface MultiSelectProps {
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

interface FieldState {
  isDisabled: boolean
  isInvalid: boolean
  isOpen: boolean
}

export function MultiSelect({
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
}: MultiSelectProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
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
  const hasRoomForAll = limit == null || limit >= options.length

  const chosenNames = chosenOptions
    .map(function toLabel(option) {
      return option.label
    })
    .join(', ')

  function removeValue(removedValue: string) {
    changeValues(
      chosenValues.filter(function isKept(chosenValue) {
        return chosenValue != removedValue
      }),
    )
  }

  function toggleList() {
    setIsOpen(isOpen == false)
  }

  function closeList() {
    setIsOpen(false)
    field.current?.focus()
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

  const fieldState = { isDisabled: disabled, isInvalid: invalid, isOpen }

  // The button lies under the chips, so that each chip can have its own.
  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <Text aria-hidden={true} style={styles.caption}>
        {label}
      </Text>

      <View
        ref={frame}
        collapsable={false}
        style={pickFieldLook(fieldState, styles)}
      >
        <Pressable
          ref={field}
          accessibilityLabel={label}
          accessibilityRole="button"
          aria-disabled={disabled}
          aria-expanded={isOpen}
          aria-valuetext={chosenNames}
          disabled={disabled}
          onKeyDown={handleKeyDown}
          onPress={toggleList}
          style={styles.button}
        />

        {chosenOptions.length == 0 && (
          // On Android only a View lets a press through to the button below.
          <View pointerEvents="none" style={styles.hintPlace}>
            <Text numberOfLines={1} style={styles.hint}>
              {placeholder}
            </Text>
          </View>
        )}

        {chosenOptions.length > 0 && (
          <ChosenChips
            chosenOptions={chosenOptions}
            disabled={disabled}
            removeLabel={words.remove}
            onRemove={removeValue}
          />
        )}

        <View pointerEvents="none">
          <ChevronDownIcon color={design.mutedForeground} width={16} />
        </View>
      </View>

      <FloatingPanel
        anchorRef={frame}
        canShrink
        isAsWideAsAnchor
        isOpen={isOpen}
        keys="dialog"
        leastWidth={LEAST_LIST_WIDTH}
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
    </Entrance>
  )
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

const FIELD_INSET = 4
const LEAST_LIST_WIDTH = 220

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: design.captionGap,
    },
    caption: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      height: design.controlHeight,
      paddingStart: FIELD_INSET,
      paddingEnd: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    fieldOpen: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    fieldInvalid: {
      borderColor: design.destructive,
    },
    fieldDisabled: {
      opacity: design.disabledOpacity,
    },
    button: {
      ...StyleSheet.absoluteFill,
      borderRadius: design.radiusMedium,
    },
    hintPlace: {
      flexGrow: 1,
      flexShrink: 1,
      paddingStart: design.fieldPaddingHorizontal - FIELD_INSET,
    },
    hint: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickFieldLook(
  { isDisabled, isInvalid, isOpen }: FieldState,
  styles: Styles,
) {
  const fieldLook: ViewStyle[] = [styles.field]

  if (isOpen) {
    fieldLook.push(styles.fieldOpen)
  }

  if (isInvalid) {
    fieldLook.push(styles.fieldInvalid)
  }

  if (isDisabled) {
    fieldLook.push(styles.fieldDisabled)
  }

  return fieldLook
}

prepareStyles(createStyles)

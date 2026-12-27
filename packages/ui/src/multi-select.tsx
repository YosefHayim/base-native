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
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { FloatingPanel } from './floating-panel'
import { ChevronDownMark } from './marks'
import { ChosenChips } from './multi-select-chips'
import { type MultiSelectLabels, OptionList } from './multi-select-list'
import type { MultiSelectOption } from './multi-select-rules'
import { Text } from './text'
import { useWords } from './use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    multiSelect: MultiSelectLabels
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
  labels?: Partial<MultiSelectLabels>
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
  labels,
  style,
  entrance,
}: MultiSelectProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const frame = useRef<ViewInstance>(null)
  const field = useRef<ViewInstance>(null)
  const [storedValues, setStoredValues] = useState(defaultValue)
  const [isOpen, setIsOpen] = useState(false)

  const words = useWords('multiSelect', englishWords, labels)
  const chosenValues = value ?? storedValues
  const chosenOptions = listChosenOptions(chosenValues, options)
  const hasRoomForAll = limit == null || limit >= options.length

  const chosenNames = chosenOptions
    .map(function toLabel(option) {
      return option.label
    })
    .join(', ')

  function changeValues(nextValues: readonly string[]) {
    setStoredValues(nextValues)
    onValueChange?.(nextValues)
  }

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
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <Text aria-hidden={true} style={looks.caption}>
        {label}
      </Text>

      <View
        ref={frame}
        collapsable={false}
        style={pickFieldLook(fieldState, looks)}
      >
        <Pressable
          ref={field}
          accessibilityLabel={label}
          accessibilityRole="button"
          accessibilityState={{ disabled, expanded: isOpen }}
          accessibilityValue={{ text: chosenNames }}
          disabled={disabled}
          onKeyDown={handleKeyDown}
          onPress={toggleList}
          style={looks.button}
        />

        {chosenOptions.length == 0 && (
          // On Android only a View lets a press through to the button below.
          <View pointerEvents="none" style={looks.hintPlace}>
            <Text numberOfLines={1} style={looks.hint}>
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
          <ChevronDownMark color={design.mutedForeground} />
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
          labels={words}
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      borderColor: design.ring,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          blurRadius: 0,
          spreadDistance: design.focusRingWidth,
          color: design.focusRing,
        },
      ],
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickFieldLook(
  { isDisabled, isInvalid, isOpen }: FieldState,
  looks: Looks,
) {
  const fieldLook: ViewStyle[] = [looks.field]

  if (isOpen) {
    fieldLook.push(looks.fieldOpen)
  }

  if (isInvalid) {
    fieldLook.push(looks.fieldInvalid)
  }

  if (isDisabled) {
    fieldLook.push(looks.fieldDisabled)
  }

  return fieldLook
}

prepareLooks(describeLooks)

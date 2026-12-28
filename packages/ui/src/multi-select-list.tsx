import { useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewInstance,
} from 'react-native'
import { Announcement } from './announcement'
import { CheckMark } from './check-mark'
import type { Design } from './design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from './design-provider'
import { HighlightText } from './highlight-text'
import type { SharedWords } from './language'
import { SearchMark } from './marks'
import {
  findOptions,
  groupOptions,
  hasEveryOption,
  type MultiSelectOption,
  toggleEveryOption,
  toggleOption,
} from './multi-select-rules'
import { drawRowRing } from './panel-looks'
import { Text, TextInput } from './text'
import { useRowHeight } from './use-row-height'

export interface MultiSelectLabels extends Pick<SharedWords, 'search'> {
  selectAll: string
  clearAll: string
  nothingFound: string
  chosenCount: (count: number, limit: number | null) => string
  remove: (label: string) => string
}

interface OptionListProps {
  label: string
  options: readonly MultiSelectOption[]
  chosenValues: readonly string[]
  onChosenChange: (values: readonly string[]) => void
  limit: number | null
  showSearch: boolean
  showSelectAll: boolean
  labels: MultiSelectLabels
}

interface OptionRowProps {
  option: MultiSelectOption
  search: string
  isChosen: boolean
  isBlocked: boolean
  onPress: () => void
  rememberRow: (row: ViewInstance | null) => void
}

export function OptionList({
  label,
  options,
  chosenValues,
  onChosenChange,
  limit,
  showSearch,
  showSelectAll,
  labels,
}: OptionListProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const design = useDesign()
  const [search, setSearch] = useState('')
  const searchField = useRef<TextInputInstance>(null)
  const rows = useRef(new Map<string, ViewInstance>())
  const focusedValue = useRef<string | null>(null)

  const foundOptions = findOptions(options, search)
  const groups = groupOptions(foundOptions)
  const isFull = limit != null && chosenValues.length >= limit

  function isBlocked(option: MultiSelectOption) {
    const isChosen = chosenValues.includes(option.value)

    return option.disabled == true || (isFull && isChosen == false)
  }

  // The rows in the order in which they stand on the screen.
  const freeOptions = groups
    .flatMap(function toOptions(group) {
      return group.options
    })
    .filter(function isFree(option) {
      return isBlocked(option) == false
    })

  function toggle(option: MultiSelectOption) {
    onChosenChange(toggleOption(chosenValues, option.value, options))
  }

  function toggleEvery() {
    onChosenChange(toggleEveryOption(chosenValues, foundOptions, options))
  }

  function focusRow(option: MultiSelectOption | undefined) {
    if (option == null) {
      return
    }

    rows.current.get(option.value)?.focus()
    focusedValue.current = option.value
  }

  function moveFocus(places: 1 | -1) {
    const focusedPlace = freeOptions.findIndex(function isFocused(option) {
      return option.value == focusedValue.current
    })

    if (places == -1 && focusedPlace <= 0) {
      focusedValue.current = null
      searchField.current?.focus()
      return
    }

    focusRow(freeOptions[focusedPlace + places])
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    // In the search they move the cursor.
    if (focusedValue.current != null && (key == 'Home' || key == 'End')) {
      event.preventDefault()

      if (key == 'Home') {
        focusRow(freeOptions.at(0))
        return
      }

      focusRow(freeOptions.at(-1))
      return
    }

    switch (key) {
      case 'ArrowDown':
        event.preventDefault()
        moveFocus(1)
        return

      case 'ArrowUp':
        event.preventDefault()
        moveFocus(-1)
    }
  }

  // Enter in the search takes the first one that was found and starts anew.
  function takeFirstFound() {
    const [firstOption] = freeOptions

    if (search != '' && firstOption != null) {
      toggle(firstOption)
      setSearch('')
    }
  }

  function forgetFocusedRow() {
    focusedValue.current = null
  }

  function showOption(option: MultiSelectOption) {
    function handlePress() {
      focusedValue.current = option.value
      vibrate('tick')
      toggle(option)
    }

    function rememberRow(row: ViewInstance | null) {
      if (row == null) {
        rows.current.delete(option.value)
        return
      }

      rows.current.set(option.value, row)
    }

    return (
      <OptionRow
        isBlocked={isBlocked(option)}
        isChosen={chosenValues.includes(option.value)}
        key={option.value}
        option={option}
        rememberRow={rememberRow}
        search={search}
        onPress={handlePress}
      />
    )
  }

  let everyLabel = labels.selectAll

  if (hasEveryOption(chosenValues, foundOptions)) {
    everyLabel = labels.clearAll
  }

  const countWords = labels.chosenCount(chosenValues.length, limit)

  return (
    <View onKeyDown={handleKeyDown} style={looks.panel}>
      {showSearch && (
        <View style={looks.searchRow}>
          <SearchMark color={design.mutedForeground} />
          <TextInput
            ref={searchField}
            accessibilityLabel={`${labels.search}: ${label}`}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus={Platform.OS == 'web'}
            placeholder={labels.search}
            placeholderTextColor={design.mutedForeground}
            returnKeyType="done"
            style={looks.searchWords}
            submitBehavior="submit"
            value={search}
            onChangeText={setSearch}
            onFocus={forgetFocusedRow}
            onSubmitEditing={takeFirstFound}
          />
        </View>
      )}

      <View style={looks.countRow}>
        <Text style={looks.quietWords}>{countWords}</Text>

        {showSelectAll && foundOptions.length > 0 && (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={toggleEvery}
          >
            <Text style={looks.everyWords}>{everyLabel}</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        accessibilityLabel={label}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
        role="group"
        style={looks.scroller}
      >
        {groups.map(function showGroup(group) {
          return (
            <View key={group.title}>
              {group.title != null && (
                <Text role="heading" style={looks.groupTitle}>
                  {group.title}
                </Text>
              )}
              {group.options.map(showOption)}
            </View>
          )
        })}

        {foundOptions.length == 0 && (
          <Text style={looks.nothingFound}>{labels.nothingFound}</Text>
        )}
      </ScrollView>

      <Announcement words={countWords} />
    </View>
  )
}

function OptionRow({
  option,
  search,
  isChosen,
  isBlocked,
  onPress,
  rememberRow,
}: OptionRowProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const rowHeight = useRowHeight()

  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.option,
      { minHeight: rowHeight },
      (pressed || isHovered || isFocused) && looks.optionTouched,
      isBlocked && looks.optionBlocked,
    ]
  }

  function handleHoverIn() {
    setIsHovered(true)
  }

  function handleHoverOut() {
    setIsHovered(false)
  }

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  return (
    <Pressable
      ref={rememberRow}
      accessibilityLabel={option.label}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChosen, disabled: isBlocked }}
      disabled={isBlocked}
      onBlur={handleBlur}
      onFocus={handleFocus}
      onHoverIn={handleHoverIn}
      onHoverOut={handleHoverOut}
      onPress={onPress}
      style={pickRowLook}
    >
      <View style={[looks.box, isChosen && looks.boxChosen]}>
        {isChosen && <CheckMark color={design.primaryForeground} />}
      </View>
      <HighlightText
        search={search}
        style={looks.optionWords}
        text={option.label}
        variant="quiet"
      />
    </Pressable>
  )
}

const VISIBLE_ROWS = 6.5
const BOX_SIDE = 18

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    panel: {
      flexShrink: 1,
    },
    searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      height: design.controlHeightLarge,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    searchWords: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      height: '100%',
      paddingVertical: 0,
      color: design.foreground,
      fontSize: design.labelSize,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    countRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingTop: design.actionGap,
      paddingBottom: design.captionGap / 2,
    },
    quietWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
    },
    everyWords: {
      color: design.primaryInk,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    scroller: {
      flexShrink: 1,
      maxHeight: design.controlHeight * VISIBLE_ROWS,
      padding: design.captionGap,
    },
    groupTitle: {
      paddingHorizontal: design.fieldPaddingHorizontal - design.captionGap,
      paddingTop: design.actionGap,
      paddingBottom: design.captionGap / 2,
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap + 2,
      paddingHorizontal: design.fieldPaddingHorizontal - design.captionGap,
      borderRadius: design.radiusMedium,
      ...drawRowRing(design),
    },
    optionTouched: {
      backgroundColor: design.accent,
    },
    optionBlocked: {
      opacity: design.disabledOpacity,
    },
    optionWords: {
      flexShrink: 1,
    },
    box: {
      alignItems: 'center',
      justifyContent: 'center',
      width: BOX_SIDE,
      height: BOX_SIDE,
      borderWidth: 1,
      borderColor: design.emptyControl,
      borderRadius: 5,
    },
    boxChosen: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    nothingFound: {
      paddingVertical: design.dialogGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)

import { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  StyleSheet,
  type TextInputInstance,
  View,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { Icon } from '../icons/icon'
import { Text, TextInput } from '../words-and-labels/text'
import type { SearchFilter } from './search-screen-rules'

interface SearchScreenFieldProps {
  typed: string
  label: string
  clearLabel: string
  isWaiting: boolean
  autoFocus: boolean
  onType: (typed: string) => void
  // The return key.
  onSubmit: () => void
}

// A quick answer comes before anyone sees the wheel.
const PATIENCE_MILLISECONDS = 350

export function SearchScreenField({
  typed,
  label,
  clearLabel,
  isWaiting,
  autoFocus,
  onType,
  onSubmit,
}: SearchScreenFieldProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const field = useRef<TextInputInstance>(null)
  const [isFocused, setIsFocused] = useState(false)
  const isWaitingLong = useIsWaitingLong(isWaiting)

  return (
    <View style={[styles.field, isFocused && styles.fieldFocused]}>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
        placeholder={label}
        placeholderTextColor={design.mutedForeground}
        ref={field}
        returnKeyType="search"
        role="searchbox"
        style={styles.input}
        value={typed}
        onBlur={function leave() {
          setIsFocused(false)
        }}
        onChangeText={onType}
        onFocus={function enter() {
          setIsFocused(true)
        }}
        onSubmitEditing={onSubmit}
      />

      {/* Lies over the field, so a press on it still opens the keyboard. */}
      <View style={styles.sign}>
        {isWaitingLong && (
          <ActivityIndicator color={design.mutedForeground} size="small" />
        )}
        {isWaitingLong == false && (
          <Icon
            color={design.mutedForeground}
            height={20}
            name="search"
            width={20}
          />
        )}
      </View>

      {typed != '' && (
        <Pressable
          accessibilityLabel={clearLabel}
          accessibilityRole="button"
          style={styles.clear}
          onPress={function clearField() {
            onType('')
            field.current?.focus()
          }}
        >
          <Icon
            color={design.mutedForeground}
            height={20}
            name="close"
            width={20}
          />
        </Pressable>
      )}
    </View>
  )
}

export function useIsWaitingLong(isWaiting: boolean): boolean {
  const [isLong, setIsLong] = useState(false)

  useEffect(
    function waitABit() {
      if (isWaiting == false) {
        return
      }

      const patience = setTimeout(function showWaiting() {
        setIsLong(true)
      }, PATIENCE_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(patience)
        setIsLong(false)
      }
    },
    [isWaiting],
  )

  return isLong
}

interface SearchScreenFiltersProps {
  filters: readonly SearchFilter[]
  filterIds: readonly string[]
  label: string
  onPress: (filterId: string) => void
}

// One line that scrolls sideways, so the results never move down for it.
export function SearchScreenFilters({
  filters,
  filterIds,
  label,
  onPress,
}: SearchScreenFiltersProps) {
  const styles = useStyles(createStyles)

  return (
    <ScrollView
      accessibilityLabel={label}
      contentContainerStyle={styles.filters}
      horizontal={true}
      keyboardShouldPersistTaps="handled"
      role="group"
      showsHorizontalScrollIndicator={false}
      style={styles.filterLine}
    >
      {filters.map(function showFilter(filter) {
        return (
          <FilterButton
            isOn={filterIds.includes(filter.id)}
            key={filter.id}
            label={filter.label}
            onPress={function pressThisFilter() {
              onPress(filter.id)
            }}
          />
        )
      })}
    </ScrollView>
  )
}

interface FilterButtonProps {
  label: string
  isOn: boolean
  onPress: () => void
}

function FilterButton({ label, isOn, onPress }: FilterButtonProps) {
  const styles = useStyles(createStyles)

  function pickTouchLook({ pressed }: PressableStateCallbackType) {
    return [styles.filterTouch, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-pressed={isOn}
      style={pickTouchLook}
      onPress={onPress}
    >
      <View style={[styles.filter, isOn && styles.filterOn]}>
        <Text style={[styles.filterWords, isOn && styles.filterWordsOn]}>
          {label}
        </Text>
      </View>
    </Pressable>
  )
}

const TOUCH_SIDE = 44
const SIDE_GAP = 24

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    field: {
      flex: 1,
      height: 52,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    input: {
      height: 50,
      paddingStart: 46,
      paddingEnd: 52,
      color: design.foreground,
      // A smaller size makes Safari on iPhone zoom into the field.
      fontSize: 16,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    sign: {
      position: 'absolute',
      top: 15,
      start: 16,
      pointerEvents: 'none',
    },
    clear: {
      position: 'absolute',
      top: 0,
      end: 0,
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    filterLine: {
      flexGrow: 0,
      flexShrink: 0,
    },
    filters: {
      gap: 8,
      paddingHorizontal: SIDE_GAP,
    },
    filterTouch: {
      height: TOUCH_SIDE,
      minWidth: TOUCH_SIDE,
      justifyContent: 'center',
      ...drawInsideRing(TOUCH_SIDE / 2, 2),
    },
    pressed: {
      opacity: 0.6,
    },
    filter: {
      height: 34,
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: 17,
    },
    filterOn: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    filterWords: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    filterWordsOn: {
      color: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)

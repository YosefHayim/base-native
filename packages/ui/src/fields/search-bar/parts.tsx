// How a search bar works. How it looks is in search-bar.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  ActivityIndicator,
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableInstance,
  type StyleProp,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { CloseIcon } from '../../icons/single/close-glyph'
import { SearchIcon } from '../../icons/single/search-glyph'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text, TextInput } from '../../words-and-labels/text/text'
import { splitFieldLook } from '../android-field-look'
import { useSpokenLabel } from '../field/words'
import { englishSearchBarWords, type SearchBarWords } from './words'

export type SearchBarSize = 'sm' | 'md' | 'lg'

export interface SearchBarProps {
  value: string
  onChangeText: (nextValue: string) => void
  placeholder?: string
  label?: string
  onSubmit?: (value: string) => void
  onCancel?: () => void
  showCancel?: boolean
  // For a search that somebody just opened, so they can type at once.
  autoFocus?: boolean
  words?: SomeWords<SearchBarWords>
  busy?: boolean
  disabled?: boolean
  size?: SearchBarSize
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

interface PressedKey {
  key: string
  isComposing?: boolean
  keyCode?: number
}

interface SearchBoxProps {
  settings: SearchBarProps
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface SearchInputProps {
  style: StyleProp<TextStyle>
  focusedStyle: StyleProp<TextStyle>
}

interface SearchMarkProps {
  style: StyleProp<ViewStyle>
  color: string
  size: number
}

interface SearchClearProps {
  style: StyleProp<ViewStyle>
  plateStyle: StyleProp<ViewStyle>
}

interface SearchCancelProps {
  slotStyle: StyleProp<ViewStyle>
  laneStyle: StyleProp<ViewStyle>
  roomStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
  wordsStyle: StyleProp<TextStyle>
}

type SearchState = ReturnType<typeof useSearchState>

const CANCEL_MILLISECONDS = 200
const CANCEL_WAIT_MILLISECONDS = 80
const CLEAR_MARK_SIZE = 10
const CLEAR_MARK_STROKE_WIDTH = 2.5
// While a Japanese or Chinese word is composed, Escape only closes the suggested
// words. Safari doesn't say that it is composing, but still sends this code.
const COMPOSING_KEY_CODE = 229

const SharedSearch = createContext<SearchState | null>(null)

export function SearchBox({ settings, style, children }: SearchBoxProps) {
  const search = useSearchState(settings)

  return (
    <Entrance preset={settings.entrance} style={style}>
      <SharedSearch value={search}>{children}</SharedSearch>
    </Entrance>
  )
}

export function SearchInput({ style, focusedStyle }: SearchInputProps) {
  const { fieldRef, ...search } = useSearch()
  const { settings, words } = search
  const { value, autoFocus = false, busy = false, disabled = false } = settings
  const design = useDesign()

  function showField(fieldLook: StyleProp<TextStyle>) {
    return (
      <TextInput
        accessibilityLabel={search.spokenLabel}
        aria-busy={busy}
        aria-disabled={disabled}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
        editable={disabled == false}
        placeholder={words.search}
        placeholderTextColor={design.mutedForeground}
        ref={fieldRef}
        returnKeyType="search"
        role="searchbox"
        style={fieldLook}
        value={value}
        onBlur={search.forgetFocus}
        onChangeText={settings.onChangeText}
        onFocus={search.followField}
        onKeyPress={search.handleKeyPress}
        onSubmitEditing={search.submitSearch}
      />
    )
  }

  const wholeLook = [style, search.focusedPart == 'field' && focusedStyle]

  if (Platform.OS == 'android') {
    const { frameLook, wordsLook } = splitFieldLook(wholeLook)

    return <View style={frameLook}>{showField(wordsLook)}</View>
  }

  return showField(wholeLook)
}

// The magnifying glass, or a spinner while the search is busy.
export function SearchMark({ style, color, size }: SearchMarkProps) {
  const { settings, words } = useSearch()
  const isMotionReduced = useReducedMotion()

  if (settings.busy) {
    return (
      <View pointerEvents="none" style={style}>
        <ActivityIndicator
          accessibilityLabel={words.searching}
          animating={isMotionReduced == false}
          color={color}
          hidesWhenStopped={false}
          size={size}
        />
      </View>
    )
  }

  return (
    <View aria-hidden pointerEvents="none" style={style}>
      <SearchIcon color={color} width={size} />
    </View>
  )
}

export function SearchClearButton({ style, plateStyle }: SearchClearProps) {
  const search = useSearch()
  const design = useDesign()

  if (search.settings.value == '' || search.settings.disabled) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={search.words.clearSearch}
      accessibilityRole="button"
      hitSlop={design.actionGap}
      style={style}
      onBlur={search.forgetFocus}
      onFocus={search.followClear}
      onPress={search.clearSearch}
    >
      <View style={plateStyle}>
        <CloseIcon
          color="background"
          strokeWidth={CLEAR_MARK_STROKE_WIDTH}
          width={CLEAR_MARK_SIZE}
        />
      </View>
    </Pressable>
  )
}

// Slides in while somebody is busy with the search.
export function SearchCancelButton({
  slotStyle,
  laneStyle,
  roomStyle,
  style,
  wordsStyle,
}: SearchCancelProps) {
  const { cancelRef, ...search } = useSearch()
  const { cancelShare, cancelWidth } = search
  const slidingLook = {
    opacity: cancelShare,
    width: cancelShare.interpolate({
      inputRange: [0, 1],
      outputRange: [0, cancelWidth],
    }),
  }

  return (
    <Animated.View style={[slotStyle, slidingLook]}>
      {search.isCancelMounted && (
        <View style={laneStyle}>
          <View style={roomStyle} onLayout={search.measureCancel}>
            <Pressable
              accessibilityRole="button"
              ref={cancelRef}
              style={style}
              onBlur={search.forgetFocus}
              onFocus={search.followCancel}
              onPress={search.cancelSearch}
            >
              <Text numberOfLines={1} style={wordsStyle}>
                {search.words.cancel}
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </Animated.View>
  )
}

export function isCancelKey({
  key,
  isComposing = false,
  keyCode,
}: PressedKey): boolean {
  if (isComposing || keyCode == COMPOSING_KEY_CODE) {
    return false
  }

  return key == 'Escape'
}

function useSearch(): SearchState {
  const search = useContext(SharedSearch)

  if (search == null) {
    throw new Error('Search bar parts must sit inside SearchBox')
  }

  return search
}

function useSearchState(settings: SearchBarProps) {
  const {
    value,
    onChangeText,
    onSubmit,
    onCancel,
    showCancel = true,
  } = settings
  const words = useWords('searchBar', englishSearchBarWords, {
    ...settings.words,
    search: settings.placeholder ?? settings.words?.search,
  })
  const spokenLabel = useSpokenLabel(settings.label) ?? words.search
  const timeScale = useTimeScale()

  const fieldRef = useRef<TextInputInstance | null>(null)
  const cancelRef = useRef<PressableInstance | null>(null)

  const [focusedPart, setFocusedPart] = useState<
    'field' | 'clear' | 'cancel' | null
  >(null)
  const [isCancelMounted, setIsCancelMounted] = useState(false)
  const [cancelWidth, setCancelWidth] = useState(0)
  const cancelShare = useAnimatedValue(0)

  // The clear and cancel buttons count too: on the web a press on them takes the
  // focus away from the field.
  const isCancelShown = showCancel && focusedPart != null

  if (isCancelShown && isCancelMounted == false) {
    setIsCancelMounted(true)
  }

  useEffect(
    function slideCancel() {
      function unmountHiddenCancel({ finished }: { finished: boolean }) {
        if (finished && isCancelShown == false) {
          setIsCancelMounted(false)
        }
      }

      // Tab or a press on Cancel leaves the field first. The short wait keeps
      // the button in place until the focus arrives.
      let delay = CANCEL_WAIT_MILLISECONDS

      if (isCancelShown) {
        delay = 0
      }

      Animated.timing(cancelShare, {
        toValue: Number(isCancelShown),
        delay,
        duration: CANCEL_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        // The field gets narrower, and the native driver cannot change a width.
        useNativeDriver: false,
      }).start(unmountHiddenCancel)
    },
    [cancelShare, isCancelShown, timeScale],
  )

  function followField() {
    setFocusedPart('field')
  }

  function followClear() {
    setFocusedPart('clear')
  }

  function followCancel() {
    setFocusedPart('cancel')
  }

  function forgetFocus() {
    setFocusedPart(null)
  }

  function clearSearch() {
    onChangeText('')
    fieldRef.current?.focus()
  }

  function cancelSearch() {
    onChangeText('')
    fieldRef.current?.blur()
    cancelRef.current?.blur()
    onCancel?.()
  }

  function submitSearch() {
    onSubmit?.(value)
  }

  function handleKeyPress(event: TextInputKeyPressEvent) {
    if (isCancelKey(event.nativeEvent)) {
      cancelSearch()
    }
  }

  function measureCancel(event: LayoutChangeEvent) {
    setCancelWidth(event.nativeEvent.layout.width)
  }

  return {
    settings,
    words,
    spokenLabel,
    fieldRef,
    cancelRef,
    focusedPart,
    isCancelMounted,
    cancelWidth,
    cancelShare,
    followField,
    followClear,
    followCancel,
    forgetFocus,
    clearSearch,
    cancelSearch,
    submitSearch,
    handleKeyPress,
    measureCancel,
  }
}

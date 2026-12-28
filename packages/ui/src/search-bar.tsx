import { type RefObject, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableInstance,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { splitFieldLook } from './android-field-look'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Icon } from './icon'
import type { SharedWords } from './language'
import { SearchMark } from './marks'
import { Text, TextInput } from './text'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

export type SearchBarSize = 'sm' | 'md' | 'lg'

const englishWords = {
  // Only heard, with a screen reader.
  searching: 'Searching',
}

interface SearchBarWords
  extends Pick<SharedWords, 'search' | 'cancel' | 'clearSearch'> {
  searching: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    searchBar: SearchBarWords
  }
}

type SearchBarPart = 'field' | 'clear' | 'cancel'

interface SearchBarProps {
  value: string
  onChangeText: (nextValue: string) => void
  placeholder?: string
  label?: string
  onSubmit?: (value: string) => void
  onCancel?: () => void
  showCancel?: boolean
  // For a search that somebody just opened, so they can type at once.
  autoFocus?: boolean
  cancelLabel?: string
  clearLabel?: string
  busy?: boolean
  busyLabel?: string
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

interface SearchBarMarkProps {
  busy: boolean
  busyLabel: string
}

interface ClearButtonProps {
  isShown: boolean
  label: string
  onBlur: () => void
  onFocus: () => void
  onPress: () => void
}

interface CancelButtonProps {
  buttonRef: RefObject<PressableInstance | null>
  isMounted: boolean
  label: string
  onBlur: () => void
  onFocus: () => void
  onLayout: (event: LayoutChangeEvent) => void
  onPress: () => void
}

const CANCEL_MILLISECONDS = 200
const CANCEL_WAIT_MILLISECONDS = 80

export function SearchBar({
  value,
  onChangeText,
  placeholder,
  label,
  onSubmit,
  onCancel,
  showCancel = true,
  autoFocus = false,
  cancelLabel,
  clearLabel,
  busy = false,
  busyLabel,
  disabled = false,
  size = 'md',
  entrance,
  style,
}: SearchBarProps) {
  const words = useWords('searchBar', englishWords, {
    search: placeholder,
    cancel: cancelLabel,
    clearSearch: clearLabel,
    searching: busyLabel,
  })
  const spokenLabel = label ?? words.search
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()

  const fieldRef = useRef<TextInputInstance | null>(null)
  const cancelRef = useRef<PressableInstance | null>(null)

  const [focusedPart, setFocusedPart] = useState<SearchBarPart | null>(null)
  const [isCancelMounted, setIsCancelMounted] = useState(false)
  const [cancelWidth, setCancelWidth] = useState(0)
  const [cancelShare] = useState(function createHiddenShare() {
    return new Animated.Value(0)
  })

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

      Animated.timing(cancelShare, {
        toValue: Number(isCancelShown),
        delay: pickCancelDelay(isCancelShown),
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

  function pickFieldLook() {
    if (focusedPart == 'field') {
      return looks.fieldFocused
    }

    return null
  }

  function pickBarLook() {
    if (disabled) {
      return looks.disabled
    }

    return null
  }

  function showField(fieldLook: StyleProp<TextStyle>) {
    return (
      <TextInput
        accessibilityLabel={spokenLabel}
        accessibilityState={{ busy: busy, disabled }}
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
        onBlur={forgetFocus}
        onChangeText={onChangeText}
        onFocus={followField}
        onKeyPress={handleKeyPress}
        onSubmitEditing={submitSearch}
      />
    )
  }

  const wholeLook = [looks.field, pickSizeLook(size, looks), pickFieldLook()]
  let field = showField(wholeLook)

  if (Platform.OS == 'android') {
    const { frameLook, wordsLook } = splitFieldLook(wholeLook)

    field = <View style={frameLook}>{showField(wordsLook)}</View>
  }

  const cancelSlotLook = {
    opacity: cancelShare,
    width: cancelShare.interpolate({
      inputRange: [0, 1],
      outputRange: [0, cancelWidth],
    }),
  }

  return (
    <Entrance preset={entrance} style={[looks.bar, pickBarLook(), style]}>
      <View style={looks.fieldSlot}>
        {field}

        <SearchBarMark busy={busy} busyLabel={words.searching} />

        <ClearButton
          isShown={value != '' && disabled == false}
          label={words.clearSearch}
          onBlur={forgetFocus}
          onFocus={followClear}
          onPress={clearSearch}
        />
      </View>

      <Animated.View style={[looks.cancelSlot, cancelSlotLook]}>
        <CancelButton
          buttonRef={cancelRef}
          isMounted={isCancelMounted}
          label={words.cancel}
          onBlur={forgetFocus}
          onFocus={followCancel}
          onLayout={measureCancel}
          onPress={cancelSearch}
        />
      </Animated.View>
    </Entrance>
  )
}

// While a Japanese or Chinese word is composed, Escape only closes the suggested
// words. Safari doesn't say that it is composing, but still sends this code.
const COMPOSING_KEY_CODE = 229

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

// Tab or a press on Cancel leaves the field first. The short wait keeps the
// button in place until the focus arrives.
function pickCancelDelay(isCancelShown: boolean): number {
  if (isCancelShown) {
    return 0
  }

  return CANCEL_WAIT_MILLISECONDS
}

function CancelButton({
  buttonRef,
  isMounted,
  label,
  onBlur,
  onFocus,
  onLayout,
  onPress,
}: CancelButtonProps) {
  const looks = useLooks(describeLooks)

  if (isMounted == false) {
    return null
  }

  return (
    <View style={looks.cancelLane}>
      <View style={looks.cancelRoom} onLayout={onLayout}>
        <Pressable
          accessibilityRole="button"
          ref={buttonRef}
          style={looks.cancel}
          onBlur={onBlur}
          onFocus={onFocus}
          onPress={onPress}
        >
          <Text numberOfLines={1} style={looks.cancelLabel}>
            {label}
          </Text>
        </Pressable>
      </View>
    </View>
  )
}

function SearchBarMark({ busy, busyLabel }: SearchBarMarkProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()

  if (busy) {
    return (
      <View pointerEvents="none" style={looks.mark}>
        <ActivityIndicator
          accessibilityLabel={busyLabel}
          animating={isMotionReduced == false}
          color={design.mutedForeground}
          hidesWhenStopped={false}
          size={MARK_SIZE}
        />
      </View>
    )
  }

  return (
    <View aria-hidden pointerEvents="none" style={looks.mark}>
      <SearchMark color={design.mutedForeground} size={MARK_SIZE} />
    </View>
  )
}

function ClearButton({
  isShown,
  label,
  onBlur,
  onFocus,
  onPress,
}: ClearButtonProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  if (isShown == false) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={design.actionGap}
      style={looks.clear}
      onBlur={onBlur}
      onFocus={onFocus}
      onPress={onPress}
    >
      <View style={looks.clearPlate}>
        <Icon
          color="background"
          name="close"
          strokeWidth={CLEAR_MARK_STROKE_WIDTH}
          width={CLEAR_MARK_SIZE}
        />
      </View>
    </Pressable>
  )
}

const MARK_SIZE = 16
const CLEAR_MARK_SIZE = 10
const CLEAR_MARK_STROKE_WIDTH = 2.5
const CLEAR_PLATE_SIZE = 18
const CANCEL_LANE_WIDTH = 240
const FOCUS_OUTLINE_ROOM = 4

function describeLooks(design: Design) {
  const markRoom = design.fieldPaddingHorizontal + MARK_SIZE + design.actionGap
  const clearRoom = design.fieldPaddingHorizontal * 2 + CLEAR_PLATE_SIZE

  const looks = StyleSheet.create({
    bar: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    fieldSlot: {
      flex: 1,
      justifyContent: 'center',
    },
    field: {
      width: '100%',
      paddingVertical: 0,
      paddingStart: markRoom,
      paddingEnd: clearRoom,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      color: design.foreground,
      // The ring below replaces the browser's own focus outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    fieldSmall: {
      height: design.controlHeightSmall,
      fontSize: design.labelSize,
    },
    fieldMedium: {
      height: design.controlHeight,
      fontSize: design.labelSize,
    },
    fieldLarge: {
      height: design.controlHeightLarge,
      fontSize: design.bodySize,
    },
    fieldFocused: {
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
    mark: {
      position: 'absolute',
      start: design.fieldPaddingHorizontal,
    },
    clear: {
      position: 'absolute',
      end: 0,
      top: 0,
      bottom: 0,
      justifyContent: 'center',
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusLarge,
    },
    clearPlate: {
      alignItems: 'center',
      justifyContent: 'center',
      width: CLEAR_PLATE_SIZE,
      height: CLEAR_PLATE_SIZE,
      borderRadius: CLEAR_PLATE_SIZE / 2,
      backgroundColor: design.mutedForeground,
    },
    cancelSlot: {
      alignSelf: 'stretch',
      overflow: 'hidden',
    },
    // Wider than the slot, so the word keeps its full width while it slides in.
    cancelLane: {
      position: 'absolute',
      start: 0,
      top: 0,
      bottom: 0,
      flexDirection: 'row',
      width: CANCEL_LANE_WIDTH,
    },
    // The slot cuts off what is outside it, so this leaves room for the outline
    // that a browser draws around a focused button.
    cancelRoom: {
      paddingVertical: FOCUS_OUTLINE_ROOM,
      paddingStart: design.fieldPaddingHorizontal,
      paddingEnd: FOCUS_OUTLINE_ROOM,
    },
    cancel: {
      flexGrow: 1,
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    cancelLabel: {
      color: design.primaryInk,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickSizeLook(size: SearchBarSize, looks: Looks) {
  switch (size) {
    case 'sm':
      return looks.fieldSmall

    case 'md':
      return looks.fieldMedium

    case 'lg':
      return looks.fieldLarge
  }
}

prepareLooks(describeLooks)

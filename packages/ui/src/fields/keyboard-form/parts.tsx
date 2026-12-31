// How a keyboard form works. How it looks is in keyboard-form.tsx.
import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Keyboard,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { ChevronUpIcon } from '../icons/single/chevron-up-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type FormElement,
  findFieldBlock,
  listTypedFields,
  pickScrollChange,
} from './keyboard-form-fields'
import { readFocusedField, useKeyboardTop } from './keyboard-form-top'
import {
  englishKeyboardFormWords,
  type KeyboardFormWords,
} from './keyboard-form-words'

export interface KeyboardFormProps {
  children: ReactNode
  bar?: 'with-keyboard' | 'while-typing' | 'none'
  words?: SomeWords<KeyboardFormWords>
  contentStyle?: StyleProp<ViewStyle>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface FormBarLooks {
  style: StyleProp<ViewStyle>
  moveStyle: StyleProp<ViewStyle>
  blockedStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  placeStyle: StyleProp<TextStyle>
  doneStyle: StyleProp<ViewStyle>
  doneWordsStyle: StyleProp<TextStyle>
  arrowColor: string
}

interface FormScrollerProps {
  settings: KeyboardFormProps
  style: StyleProp<ViewStyle>
  fillStyle: StyleProp<ViewStyle>
  contentStyle: StyleProp<ViewStyle>
  barLooks: FormBarLooks
  // How far a field stays from the edge when it is scrolled into sight.
  gap: number
}

interface FocusedPlace {
  index: number
  count: number
}

interface FormBarProps extends FormBarLooks {
  place: FocusedPlace
  words: KeyboardFormWords
  onMove: (change: number) => void
}

interface MoveButtonProps {
  label: string
  isBlocked: boolean
  style: StyleProp<ViewStyle>
  blockedStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  onPress: () => void
  children: ReactNode
}

export function FormScroller({
  settings,
  style,
  fillStyle,
  contentStyle,
  barLooks,
  gap,
}: FormScrollerProps) {
  const { children, bar = 'with-keyboard' } = settings
  const words = useWords(
    'keyboardForm',
    englishKeyboardFormWords,
    settings.words,
  )
  const isMotionReduced = useReducedMotion()
  const keyboardTop = useKeyboardTop()

  const frameRef = useRef<ViewInstance>(null)
  const scrollRef = useRef<ScrollViewInstance>(null)
  const visibleRef = useRef<ViewInstance>(null)
  const contentRef = useRef<ViewInstance>(null)
  const scrolledBy = useRef(0)
  const blurTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const [formBottom, setFormBottom] = useState(0)
  const [place, setPlace] = useState<FocusedPlace | null>(null)

  let isBarWanted = bar == 'while-typing'

  if (bar == 'with-keyboard') {
    isBarWanted = keyboardTop != null
  }

  let coveredHeight = 0

  if (keyboardTop != null) {
    coveredHeight = Math.max(formBottom - keyboardTop, 0)
  }

  // Android can make the whole screen shorter for the keyboard, or not. Both
  // work, because the form looks where it ends each time.
  useEffect(
    function measureForKeyboard() {
      if (keyboardTop != null) {
        measureBottom(frameRef.current, setFormBottom)
      }
    },
    [keyboardTop],
  )

  useEffect(function forgetBlurTimer() {
    return function stopBlurTimer() {
      clearTimeout(blurTimer.current)
    }
  }, [])

  function measureNewSize() {
    measureBottom(frameRef.current, setFormBottom)
  }

  function rememberScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrolledBy.current = event.nativeEvent.contentOffset.y
  }

  function rememberFocus() {
    clearTimeout(blurTimer.current)
    setPlace(readFocusedPlace(contentRef.current))
    showFocusedField()
  }

  // Moving to the next field also leaves this one, so the bar waits a moment.
  function rememberBlur() {
    clearTimeout(blurTimer.current)
    blurTimer.current = setTimeout(function readPlaceAgain() {
      setPlace(readFocusedPlace(contentRef.current))
    }, 0)
  }

  function showFocusedField() {
    const form = contentRef.current
    const visibleFrame = visibleRef.current?.getBoundingClientRect()
    const field = findFocusedField(form)

    if (form == null || visibleFrame == null || field == null) {
      return
    }

    const block = findFieldBlock(form, field)
    const scrollChange = pickScrollChange({
      block: block.getBoundingClientRect(),
      field: field.getBoundingClientRect(),
      visible: visibleFrame,
      gap,
    })

    if (scrollChange == 0) {
      return
    }

    scrollRef.current?.scrollTo({
      y: Math.max(scrolledBy.current + scrollChange, 0),
      animated: isMotionReduced == false,
    })
  }

  function moveFocus(change: number) {
    if (place == null || contentRef.current == null) {
      return
    }

    const fields = listTypedFields(contentRef.current)

    fields[place.index + change]?.focus?.()
  }

  return (
    <Entrance preset={settings.entrance} style={style}>
      <View
        ref={frameRef}
        collapsable={false}
        style={[fillStyle, { paddingBottom: coveredHeight }]}
        onLayout={measureNewSize}
      >
        <View
          ref={visibleRef}
          collapsable={false}
          style={fillStyle}
          onLayout={showFocusedField}
        >
          <ScrollView
            ref={scrollRef}
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            style={fillStyle}
            onContentSizeChange={showFocusedField}
            onScroll={rememberScroll}
          >
            <View
              ref={contentRef}
              collapsable={false}
              style={contentStyle}
              onBlur={rememberBlur}
              onFocus={rememberFocus}
            >
              {children}
            </View>
          </ScrollView>
        </View>

        {isBarWanted && place != null && (
          <FormBar
            {...barLooks}
            place={place}
            words={words}
            onMove={moveFocus}
          />
        )}
      </View>
    </Entrance>
  )
}

// Previous, next, where you are, and Done.
function FormBar({
  place,
  words,
  onMove,
  style,
  moveStyle,
  blockedStyle,
  pressedStyle,
  placeStyle,
  doneStyle,
  doneWordsStyle,
  arrowColor,
}: FormBarProps) {
  function moveBack() {
    onMove(-1)
  }

  function moveOn() {
    onMove(1)
  }

  function finish() {
    Keyboard.dismiss()
  }

  // A press must not take the caret, and with it the keyboard, from the field.
  function keepCaret(event: { preventDefault: () => void }) {
    event.preventDefault()
  }

  function pickDoneLook({ pressed }: { pressed: boolean }) {
    return [doneStyle, pressed && pressedStyle]
  }

  return (
    <View accessibilityRole="toolbar" style={style} onPointerDown={keepCaret}>
      <MoveButton
        isBlocked={place.index == 0}
        label={words.previousField}
        style={moveStyle}
        blockedStyle={blockedStyle}
        pressedStyle={pressedStyle}
        onPress={moveBack}
      >
        <ChevronUpIcon color={arrowColor} width={20} />
      </MoveButton>
      <MoveButton
        isBlocked={place.index == place.count - 1}
        label={words.nextField}
        style={moveStyle}
        blockedStyle={blockedStyle}
        pressedStyle={pressedStyle}
        onPress={moveOn}
      >
        <ChevronDownIcon color={arrowColor} width={20} />
      </MoveButton>

      <Text aria-hidden style={placeStyle}>
        {`${place.index + 1} / ${place.count}`}
      </Text>

      <Pressable
        accessibilityRole="button"
        style={pickDoneLook}
        onPress={finish}
      >
        <Text style={doneWordsStyle}>{words.done}</Text>
      </Pressable>
    </View>
  )
}

function MoveButton({
  label,
  isBlocked,
  style,
  blockedStyle,
  pressedStyle,
  onPress,
  children,
}: MoveButtonProps) {
  function pickLook({ pressed }: { pressed: boolean }) {
    return [style, pressed && pressedStyle, isBlocked && blockedStyle]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={isBlocked}
      disabled={isBlocked}
      style={pickLook}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

function measureBottom(
  frame: ViewInstance | null,
  tellBottom: (bottom: number) => void,
) {
  frame?.measureInWindow(function readBottom(_left, top, _width, height) {
    tellBottom(top + height)
  })
}

function findFocusedField(form: FormElement | null): FormElement | undefined {
  if (form == null) {
    return undefined
  }

  const focusedField = readFocusedField()

  return listTypedFields(form).find(function isFocused(field) {
    return field == focusedField
  })
}

function readFocusedPlace(form: FormElement | null): FocusedPlace | null {
  const focusedField = findFocusedField(form)

  if (form == null || focusedField == null) {
    return null
  }

  const fields = listTypedFields(form)

  return { index: fields.indexOf(focusedField), count: fields.length }
}

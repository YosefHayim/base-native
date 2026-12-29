import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Keyboard,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { ChevronDownMark, ChevronUpMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  type FormElement,
  findFieldBlock,
  listTypedFields,
  pickScrollChange,
} from './keyboard-form-fields'
import { readFocusedField, useKeyboardTop } from './keyboard-form-top'

export type KeyboardFormBar = 'with-keyboard' | 'while-typing' | 'none'

interface KeyboardFormProps {
  children: ReactNode
  bar?: KeyboardFormBar
  previousLabel?: string
  nextLabel?: string
  doneLabel?: string
  contentStyle?: StyleProp<ViewStyle>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FocusedPlace {
  index: number
  count: number
}

interface FormBarProps {
  place: FocusedPlace
  previousLabel: string
  nextLabel: string
  doneLabel: string
  onMove: (change: number) => void
}

interface MoveButtonProps {
  label: string
  isBlocked: boolean
  onPress: () => void
  children: ReactNode
}

interface KeyboardFormWords extends Pick<SharedWords, 'done'> {
  previousField: string
  nextField: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    keyboardForm: KeyboardFormWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  previousField: 'Previous field',
  nextField: 'Next field',
}

export function KeyboardForm({
  children,
  bar = 'with-keyboard',
  previousLabel,
  nextLabel,
  doneLabel,
  contentStyle,
  style,
  entrance,
}: KeyboardFormProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('keyboardForm', englishWords, {
    previousField: previousLabel,
    nextField: nextLabel,
    done: doneLabel,
  })
  const design = useDesign()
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

  const isBarShown = pickBarShown(bar, keyboardTop != null) && place != null

  const coveredHeight = pickCoveredHeight(formBottom, keyboardTop)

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
      gap: design.dialogGap,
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
    <Entrance preset={entrance} style={[looks.fill, style]}>
      <View
        ref={frameRef}
        collapsable={false}
        style={[looks.fill, { paddingBottom: coveredHeight }]}
        onLayout={measureNewSize}
      >
        <View
          ref={visibleRef}
          collapsable={false}
          style={looks.fill}
          onLayout={showFocusedField}
        >
          <ScrollView
            ref={scrollRef}
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            style={looks.fill}
            onContentSizeChange={showFocusedField}
            onScroll={rememberScroll}
          >
            <View
              ref={contentRef}
              collapsable={false}
              style={[looks.content, contentStyle]}
              onBlur={rememberBlur}
              onFocus={rememberFocus}
            >
              {children}
            </View>
          </ScrollView>
        </View>

        {isBarShown && (
          <FormBar
            doneLabel={words.done}
            nextLabel={words.nextField}
            place={place}
            previousLabel={words.previousField}
            onMove={moveFocus}
          />
        )}
      </View>
    </Entrance>
  )
}

function FormBar({
  place,
  previousLabel,
  nextLabel,
  doneLabel,
  onMove,
}: FormBarProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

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

  return (
    <View
      accessibilityRole="toolbar"
      style={looks.bar}
      onPointerDown={keepCaret}
    >
      <MoveButton
        isBlocked={place.index == 0}
        label={previousLabel}
        onPress={moveBack}
      >
        <ChevronUpMark color={design.foreground} size={20} />
      </MoveButton>
      <MoveButton
        isBlocked={place.index == place.count - 1}
        label={nextLabel}
        onPress={moveOn}
      >
        <ChevronDownMark color={design.foreground} size={20} />
      </MoveButton>

      <Text aria-hidden style={looks.place}>
        {`${place.index + 1} / ${place.count}`}
      </Text>

      <Pressable
        accessibilityRole="button"
        style={pickDoneLook}
        onPress={finish}
      >
        <Text style={looks.doneLabel}>{doneLabel}</Text>
      </Pressable>
    </View>
  )

  function pickDoneLook({ pressed }: { pressed: boolean }) {
    return [looks.done, pressed && looks.pressed]
  }
}

function MoveButton({ label, isBlocked, onPress, children }: MoveButtonProps) {
  const looks = useLooks(describeLooks)

  function pickLook({ pressed }: { pressed: boolean }) {
    return [
      looks.move,
      pressed && looks.pressed,
      isBlocked && looks.moveBlocked,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isBlocked }}
      disabled={isBlocked}
      style={pickLook}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

const BAR_HEIGHT = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    fill: {
      flex: 1,
      minHeight: 0,
    },
    content: {
      gap: design.dialogGap,
      padding: design.dialogGap,
    },
    bar: {
      height: BAR_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      paddingHorizontal: design.actionGap,
      borderTopWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    move: {
      width: 40,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    moveBlocked: {
      opacity: 0.3,
    },
    pressed: {
      backgroundColor: design.secondary,
    },
    place: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    done: {
      height: 36,
      justifyContent: 'center',
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusMedium,
    },
    doneLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

function pickBarShown(bar: KeyboardFormBar, isKeyboardUp: boolean): boolean {
  switch (bar) {
    case 'with-keyboard':
      return isKeyboardUp

    case 'while-typing':
      return true

    case 'none':
      return false
  }
}

function measureBottom(
  frame: ViewInstance | null,
  tellBottom: (bottom: number) => void,
) {
  frame?.measureInWindow(function readBottom(_left, top, _width, height) {
    tellBottom(top + height)
  })
}

function pickCoveredHeight(formBottom: number, keyboardTop: number | null) {
  if (keyboardTop == null) {
    return 0
  }

  return Math.max(formBottom - keyboardTop, 0)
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

prepareLooks(describeLooks)

import { useEffect, useRef, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { type Design, drawFocusRing } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { Spinner } from '../feedback/spinner'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text, TextInput } from '../words-and-labels/text'
import { readTextToSave } from './editable-text-rules'

export interface EditableTextWords {
  saving: string
  saved: string
  refused: string
}

interface EditableTextProps {
  label: string
  value?: string
  defaultValue?: string
  // A promise shows that it is saving. When it fails, its message is shown and
  // the typed words stay.
  onSave?: (text: string) => unknown
  placeholder?: string
  multiline?: boolean
  required?: boolean
  maxLength?: number
  disabled?: boolean
  words?: SomeWords<EditableTextWords>
  textStyle?: StyleProp<TextStyle>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type SaveState = 'resting' | 'saving' | 'saved' | 'refused'

interface StateMarkProps {
  saveState: SaveState
  isEditing: boolean
  isDisabled: boolean
}

// The text is always the field itself. Nothing is swapped when somebody taps
// it, so no letter moves, and the cursor stands right where the finger was.
export function EditableText({
  label,
  value,
  defaultValue = '',
  onSave,
  placeholder = '',
  multiline = false,
  required = false,
  maxLength,
  disabled = false,
  words: passedWords,
  textStyle,
  style,
  entrance,
}: EditableTextProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const field = useRef<TextInputInstance>(null)
  const isGoingBack = useRef(false)
  const [savedText, setSavedText] = useOwnValue(value, defaultValue)
  const [typedText, setTypedText] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [saveState, setSaveState] = useState<SaveState>('resting')
  const [reason, setReason] = useState('')

  const words = useWords('editableText', englishWords, passedWords)
  const shownText = typedText ?? savedText
  const isSaving = saveState == 'saving'
  const lettersLook = [looks.letters, textStyle]

  useEffect(
    function hideSavedMark() {
      if (saveState != 'saved') {
        return
      }

      const timer = setTimeout(function rest() {
        setSaveState('resting')
      }, SAVED_MILLISECONDS)

      return function stopTimer() {
        clearTimeout(timer)
      }
    },
    [saveState],
  )

  async function save(textToSave: string) {
    const saving = onSave?.(textToSave)

    if (saving instanceof Promise == false) {
      setSavedText(textToSave)
      setTypedText(null)
      setSaveState('saved')
      return
    }

    setTypedText(textToSave)
    setSaveState('saving')

    try {
      await saving
      setSavedText(textToSave)
      setTypedText(null)
      setSaveState('saved')
    } catch (error) {
      setReason(readReason(error, words.refused))
      setSaveState('refused')
    }
  }

  function handleType(nextText: string) {
    setTypedText(nextText)

    if (saveState != 'resting') {
      setSaveState('resting')
    }
  }

  function handleFocus() {
    setIsEditing(true)
  }

  function handleBlur() {
    setIsEditing(false)

    if (isGoingBack.current) {
      isGoingBack.current = false
      setTypedText(null)
      setSaveState('resting')
      return
    }

    const textToSave = readTextToSave({
      typedText: shownText,
      savedText,
      multiline,
      required,
    })

    if (textToSave == null) {
      setTypedText(null)
      setSaveState('resting')
      return
    }

    save(textToSave)
  }

  function handleKeyPress(event: TextInputKeyPressEvent) {
    if (event.nativeEvent.key == 'Escape') {
      event.preventDefault()
      isGoingBack.current = true
      field.current?.blur()
    }
  }

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View
        style={[
          looks.frame,
          isEditing && looks.frameEditing,
          saveState == 'refused' && looks.frameRefused,
          disabled && looks.disabled,
        ]}
      >
        <View style={looks.textSpace}>
          <Text
            aria-hidden={true}
            importantForAccessibility="no-hide-descendants"
            style={[lettersLook, looks.unseen]}
          >
            {fillLastLine(shownText, placeholder)}
          </Text>

          <TextInput
            ref={field}
            accessibilityLabel={label}
            accessibilityState={{ busy: isSaving, disabled }}
            aria-busy={isSaving}
            aria-invalid={saveState == 'refused'}
            editable={disabled == false && isSaving == false}
            maxLength={maxLength}
            multiline={true}
            placeholder={placeholder}
            placeholderTextColor={design.mutedForeground}
            returnKeyType={pickReturnKey(multiline)}
            scrollEnabled={false}
            selectionColor={design.primaryInk}
            style={[lettersLook, looks.field, isSaving && looks.fieldSaving]}
            submitBehavior={pickSubmitBehavior(multiline)}
            value={shownText}
            onBlur={handleBlur}
            onChangeText={handleType}
            onFocus={handleFocus}
            onKeyPress={handleKeyPress}
          />
        </View>

        <View pointerEvents="none" style={looks.mark}>
          <StateMark
            isDisabled={disabled}
            isEditing={isEditing}
            saveState={saveState}
          />
        </View>
      </View>

      {saveState == 'refused' && (
        <Text aria-hidden={true} style={looks.reason}>
          {reason}
        </Text>
      )}

      <Announcement words={pickSpokenWords({ saveState, reason, words })} />
    </Entrance>
  )
}

// Every state has its sign in the same place, so the text never moves for it.
function StateMark({ saveState, isEditing, isDisabled }: StateMarkProps) {
  const design = useDesign()

  if (saveState == 'saving') {
    return <Spinner entrance="none" size="sm" />
  }

  if (saveState == 'saved') {
    return <CheckMark />
  }

  if (isEditing || isDisabled) {
    return null
  }

  return (
    <Svg fill="none" height={14} viewBox="0 0 16 16" width={14}>
      <Path
        d="M10.6 3 L13 5.4 L5.6 12.8 L2.6 13.4 L3.2 10.4 Z"
        stroke={design.mutedForeground}
        strokeLinejoin="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

const SAVED_MILLISECONDS = 1600
const FRAME_REACH = 6

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    editableText: EditableTextWords
  }
}

const englishWords = {
  refused: 'That could not be saved. Please try again.',
  // Only heard, with a screen reader.
  saving: 'Saving',
  saved: 'Saved',
}

interface SpokenWords {
  saveState: SaveState
  reason: string
  words: EditableTextWords
}

function pickSpokenWords({ saveState, reason, words }: SpokenWords): string {
  switch (saveState) {
    case 'saving':
      return words.saving

    case 'saved':
      return words.saved

    case 'refused':
      return reason

    case 'resting':
      return ''
  }
}

function readReason(error: unknown, usualReason: string): string {
  if (error instanceof Error && error.message != '') {
    return error.message
  }

  return usualReason
}

// The unseen text gives the field its height. An empty last line would have
// none, so a space stands in it.
function fillLastLine(text: string, placeholder: string): string {
  if (text == '') {
    return `${placeholder} `
  }

  return `${text}${EMPTY_LETTER}`
}

const EMPTY_LETTER = '\u200b'

function pickReturnKey(multiline: boolean) {
  if (multiline) {
    return 'default'
  }

  return 'done'
}

function pickSubmitBehavior(multiline: boolean) {
  if (multiline) {
    return 'newline'
  }

  return 'blurAndSubmit'
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
    },
    // The frame reaches out of its place, so the text lines up with others.
    frame: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.actionGap,
      marginHorizontal: -FRAME_REACH - 1,
      paddingHorizontal: FRAME_REACH,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    frameEditing: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    frameRefused: {
      borderColor: design.destructive,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    textSpace: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
    },
    letters: {
      margin: 0,
      paddingHorizontal: 0,
      paddingVertical: 4,
      color: design.foreground,
      fontSize: design.labelSize,
      includeFontPadding: false,
      textAlignVertical: 'top',
    },
    unseen: {
      opacity: 0,
    },
    field: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      // The ring around the frame replaces the browser's own outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    fieldSaving: {
      color: design.mutedForeground,
    },
    mark: {
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      width: 16,
      height: 16,
    },
    reason: {
      marginTop: design.captionGap,
      color: design.destructiveInk,
      fontSize: design.labelSize,
    },
  })

  return looks
}

prepareLooks(describeLooks)

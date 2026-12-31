// How an editable text works. How it looks is in editable-text.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type StyleProp,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { Spinner } from '../../feedback/spinner/spinner'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import { CheckMark } from '../../icons/check-mark'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text, TextInput } from '../../words-and-labels/text/text'
import { useSpokenLabel } from '../field/words'
import { readTextToSave } from './rules'
import { type EditableTextWords, englishEditableTextWords } from './words'

export interface EditableTextProps {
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

interface EditableBoxProps {
  settings: EditableTextProps
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface EditableFrameProps {
  style: StyleProp<ViewStyle>
  editingStyle: StyleProp<ViewStyle>
  refusedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface EditableFieldProps {
  style: StyleProp<ViewStyle>
  lettersStyle: StyleProp<TextStyle>
  unseenStyle: StyleProp<TextStyle>
  fieldStyle: StyleProp<TextStyle>
  savingStyle: StyleProp<TextStyle>
}

interface EditableMarkProps {
  style: StyleProp<ViewStyle>
  penColor: string
}

type EditableState = ReturnType<typeof useEditableState>

const SAVED_MILLISECONDS = 1600
const EMPTY_LETTER = '\u200b'

const SharedEditable = createContext<EditableState | null>(null)

export function EditableBox({ settings, style, children }: EditableBoxProps) {
  const editable = useEditableState(settings)

  return (
    <Entrance preset={settings.entrance} style={style}>
      <SharedEditable value={editable}>{children}</SharedEditable>
      <Announcement words={pickSpokenWords(editable)} />
    </Entrance>
  )
}

export function EditableFrame({
  style,
  editingStyle,
  refusedStyle,
  disabledStyle,
  children,
}: EditableFrameProps) {
  const editable = useEditable()

  return (
    <View
      style={[
        style,
        editable.isEditing && editingStyle,
        editable.saveState == 'refused' && refusedStyle,
        editable.settings.disabled && disabledStyle,
      ]}
    >
      {children}
    </View>
  )
}

// The text is always the field itself. Nothing is swapped when somebody taps
// it, so no letter moves, and the cursor stands right where the finger was.
export function EditableField({
  style,
  lettersStyle,
  unseenStyle,
  fieldStyle,
  savingStyle,
}: EditableFieldProps) {
  const { field, ...editable } = useEditable()
  const { settings, shownText, saveState } = editable
  const {
    placeholder = '',
    multiline = false,
    disabled = false,
    maxLength,
    textStyle,
  } = settings
  const design = useDesign()
  const spokenLabel = useSpokenLabel(settings.label)
  const isSaving = saveState == 'saving'
  const lettersLook = [lettersStyle, textStyle]
  let returnKeyType: 'default' | 'done' = 'done'
  let submitBehavior: 'newline' | 'blurAndSubmit' = 'blurAndSubmit'

  if (multiline) {
    returnKeyType = 'default'
    submitBehavior = 'newline'
  }

  return (
    <View style={style}>
      <Text
        aria-hidden={true}
        importantForAccessibility="no-hide-descendants"
        style={[lettersLook, unseenStyle]}
      >
        {fillLastLine(shownText, placeholder)}
      </Text>

      <TextInput
        ref={field}
        accessibilityLabel={spokenLabel}
        aria-disabled={disabled}
        aria-busy={isSaving}
        aria-invalid={saveState == 'refused'}
        editable={disabled == false && isSaving == false}
        maxLength={maxLength}
        multiline={true}
        placeholder={placeholder}
        placeholderTextColor={design.mutedForeground}
        returnKeyType={returnKeyType}
        scrollEnabled={false}
        selectionColor={design.primaryInk}
        style={[lettersLook, fieldStyle, isSaving && savingStyle]}
        submitBehavior={submitBehavior}
        value={shownText}
        onBlur={editable.handleBlur}
        onChangeText={editable.handleType}
        onFocus={editable.handleFocus}
        onKeyPress={editable.handleKeyPress}
      />
    </View>
  )
}

// Every state has its sign in the same place, so the text never moves for it.
export function EditableMark({ style, penColor }: EditableMarkProps) {
  const { saveState, isEditing, settings } = useEditable()

  function drawSign() {
    if (saveState == 'saving') {
      return <Spinner entrance="none" size="sm" />
    }

    if (saveState == 'saved') {
      return <CheckMark />
    }

    if (isEditing || settings.disabled) {
      return null
    }

    return (
      <Svg fill="none" height={14} viewBox="0 0 16 16" width={14}>
        <Path
          d="M10.6 3 L13 5.4 L5.6 12.8 L2.6 13.4 L3.2 10.4 Z"
          stroke={penColor}
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
      </Svg>
    )
  }

  return (
    <View pointerEvents="none" style={style}>
      {drawSign()}
    </View>
  )
}

export function EditableReason({ style }: { style: StyleProp<TextStyle> }) {
  const { saveState, reason } = useEditable()

  if (saveState != 'refused') {
    return null
  }

  return (
    <Text aria-hidden={true} style={style}>
      {reason}
    </Text>
  )
}

function useEditable(): EditableState {
  const editable = useContext(SharedEditable)

  if (editable == null) {
    throw new Error('Editable text parts must sit inside EditableBox')
  }

  return editable
}

function useEditableState(settings: EditableTextProps) {
  const {
    value,
    defaultValue = '',
    onSave,
    multiline = false,
    required = false,
  } = settings
  const field = useRef<TextInputInstance>(null)
  const isGoingBack = useRef(false)
  const [savedText, setSavedText] = useOwnValue(value, defaultValue)
  const [typedText, setTypedText] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [saveState, setSaveState] = useState<SaveState>('resting')
  const [reason, setReason] = useState('')

  const words = useWords(
    'editableText',
    englishEditableTextWords,
    settings.words,
  )
  const shownText = typedText ?? savedText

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

  return {
    settings,
    words,
    field,
    shownText,
    isEditing,
    saveState,
    reason,
    handleType,
    handleFocus,
    handleBlur,
    handleKeyPress,
  }
}

function pickSpokenWords({ saveState, reason, words }: EditableState): string {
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

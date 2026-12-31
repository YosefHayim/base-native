// How an input group works. How it looks is in input-group.tsx.
import {
  Children,
  createContext,
  type ElementType,
  isValidElement,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  type TextInputInstance,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { TextInput } from '../../words-and-labels/text/text'
import { useSpokenLabel } from '../field/words'

export interface InputGroupProps {
  children: ReactNode
  disabled?: boolean
  invalid?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface InputGroupAddonProps {
  children: ReactNode
  align?: 'inline-start' | 'inline-end' | 'block-start' | 'block-end'
  style?: StyleProp<ViewStyle>
}

export interface InputGroupFieldProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  value?: string
  onChangeText?: (typed: string) => void
  placeholder?: string
  disabled?: boolean
  style?: StyleProp<TextStyle>
}

interface GroupBoxProps extends InputGroupProps {
  // The addon component, to tell the addons from the field.
  addonType: ElementType
  frameStyle: StyleProp<ViewStyle>
  boxStyle: StyleProp<ViewStyle>
  focusedStyle: StyleProp<ViewStyle>
  invalidStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
}

interface GroupAddonPressProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
}

interface GroupButtonPressProps {
  label: string | undefined
  children: ReactNode
  onPress: (() => void) | undefined
  disabled: boolean
  plateStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
}

interface GroupFieldProps extends InputGroupFieldProps {
  multiline?: boolean
  fieldStyle: StyleProp<TextStyle>
}

interface InputGroupShare {
  askFieldFocus: () => void
  isDisabled: boolean
  isFocused: boolean
  keepField: (field: TextInputInstance | null) => void
  markBlurred: () => void
  markFocused: () => void
  noteFieldEditable: (isEditable: boolean) => void
}

interface InputGroupBuckets {
  'block-start': ReactNode[]
  'inline-start': ReactNode[]
  field: ReactNode[]
  'inline-end': ReactNode[]
  'block-end': ReactNode[]
}

interface FieldWriting {
  value?: string
  onChangeText?: (typed: string) => void
  placeholder?: string
}

const SharedInputGroup = createContext<InputGroupShare | null>(null)

export function GroupBox({
  children,
  disabled = false,
  invalid = false,
  style,
  entrance,
  addonType,
  frameStyle,
  boxStyle,
  focusedStyle,
  invalidStyle,
  disabledStyle,
}: GroupBoxProps) {
  const [isFocused, setIsFocused] = useState(false)
  const [isFieldEditable, setIsFieldEditable] = useState(true)
  const fieldHost = useRef<TextInputInstance | null>(null)

  function markFocused() {
    setIsFocused(true)
  }

  function markBlurred() {
    setIsFocused(false)
  }

  function keepField(field: TextInputInstance | null) {
    fieldHost.current = field
  }

  function noteFieldEditable(isEditable: boolean) {
    setIsFieldEditable(isEditable)
  }

  function askFieldFocus() {
    const field = fieldHost.current

    if (field == null) {
      return
    }

    if (isFieldEditable == false) {
      return
    }

    field.focus()
  }

  const shared: InputGroupShare = {
    askFieldFocus,
    isDisabled: disabled,
    isFocused,
    keepField,
    markBlurred,
    markFocused,
    noteFieldEditable,
  }

  const buckets = placeChildren(children, addonType)
  const groupStyle = [
    boxStyle,
    isFocused && focusedStyle,
    invalid && invalidStyle,
    disabled && disabledStyle,
    style,
  ]

  return (
    <Entrance preset={entrance} style={frameStyle}>
      <SharedInputGroup value={shared}>
        <View aria-disabled={disabled} role="group" style={groupStyle}>
          {buckets['block-start']}
          {buckets['inline-start']}
          {buckets.field}
          {buckets['inline-end']}
          {buckets['block-end']}
        </View>
      </SharedInputGroup>
    </Entrance>
  )
}

// A press on an addon puts the cursor in the field.
export function GroupAddonPress({ children, style }: GroupAddonPressProps) {
  const shared = useInputGroupShare()

  function handlePress() {
    if (shared.isDisabled) {
      return
    }

    shared.askFieldFocus()
  }

  return (
    <Pressable onPress={handlePress} role="group" style={style}>
      {children}
    </Pressable>
  )
}

export function GroupButtonPress({
  label,
  children,
  onPress,
  disabled,
  plateStyle,
  disabledStyle,
  style,
}: GroupButtonPressProps) {
  const shared = useInputGroupShare()
  const isBlocked = shared.isDisabled || disabled
  // A disabled group is faded as a whole, so its button doesn't fade twice.
  const isFadedByItself = disabled && shared.isDisabled == false

  function handlePress() {
    if (isBlocked) {
      return
    }

    if (onPress == null) {
      return
    }

    onPress()
  }

  // A blocked button still takes the press, so the addon does not focus.
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={isBlocked}
      onPress={handlePress}
      style={[plateStyle, isFadedByItself && disabledStyle, style]}
    >
      {children}
    </Pressable>
  )
}

export function GroupField({
  label,
  value: typed,
  onChangeText,
  placeholder,
  disabled = false,
  style,
  multiline,
  fieldStyle,
}: GroupFieldProps) {
  const design = useDesign()
  const { keepField, ...shared } = useInputGroupShare()
  const spokenLabel = useSpokenLabel(label)
  const isEditable = shared.isDisabled == false && disabled == false

  useEffect(function rememberFieldEditable() {
    shared.noteFieldEditable(isEditable)
  })

  const writing = readFieldWriting(typed, onChangeText, placeholder)

  function handleFocus() {
    shared.markFocused()
  }

  function handleBlur() {
    shared.markBlurred()
  }

  return (
    <TextInput
      accessibilityLabel={spokenLabel}
      aria-disabled={isEditable == false}
      editable={isEditable}
      multiline={multiline}
      placeholderTextColor={design.mutedForeground}
      ref={keepField}
      style={[fieldStyle, style]}
      underlineColorAndroid={design.transparent}
      onBlur={handleBlur}
      onFocus={handleFocus}
      {...writing}
    />
  )
}

function useInputGroupShare(): InputGroupShare {
  const shared = useContext(SharedInputGroup)

  if (shared == null) {
    throw new Error('Input group parts must sit inside InputGroup')
  }

  return shared
}

function readChildPlace(
  child: ReactNode,
  addonType: ElementType,
): keyof InputGroupBuckets {
  if (isValidElement<InputGroupAddonProps>(child) == false) {
    return 'field'
  }

  if (child.type != addonType) {
    return 'field'
  }

  return child.props.align ?? 'inline-start'
}

// React Native has no flex order, so the group places each addon by its align.
function placeChildren(
  children: ReactNode,
  addonType: ElementType,
): InputGroupBuckets {
  const buckets: InputGroupBuckets = {
    'block-start': [],
    'inline-start': [],
    field: [],
    'inline-end': [],
    'block-end': [],
  }

  const childList = Children.toArray(children)

  for (const child of childList) {
    const place = readChildPlace(child, addonType)

    buckets[place].push(child)
  }

  return buckets
}

// A missing setting is left off, so TextInput stays uncontrolled.
function readFieldWriting(
  typed: string | undefined,
  onChangeText: ((typed: string) => void) | undefined,
  placeholder: string | undefined,
): FieldWriting {
  const writing: FieldWriting = {}

  if (typed != null) {
    writing.value = typed
  }

  if (onChangeText != null) {
    writing.onChangeText = onChangeText
  }

  if (placeholder != null) {
    writing.placeholder = placeholder
  }

  return writing
}

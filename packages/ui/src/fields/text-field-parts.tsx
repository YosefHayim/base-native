// How a text field works. How it looks is in text-field.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useId,
  useState,
} from 'react'
import {
  type KeyboardTypeOptions,
  Platform,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text, TextInput } from '../words-and-labels/text'
import { splitFieldLook } from './android-field-look'
import { useSpokenLabel } from './field-words'

export type FieldKind =
  'text' | 'email' | 'password' | 'number' | 'telephone' | 'url'

export interface TextFieldProps {
  // Shown above the field. Leave it out in a Field, which has its own label.
  label?: string
  value: string
  placeholder: string
  onChangeText: (typedText: string) => void
  // Enter in a browser, and the key that ends typing on a phone.
  onSubmitEditing?: () => void
  // The cursor is in the field as soon as it appears.
  autoFocus?: boolean
  kind?: FieldKind
  disabled?: boolean
  invalid?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset | undefined
}

interface TextFieldBoxProps extends TextFieldProps {
  dimmedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface TextFieldCaptionProps {
  style: StyleProp<TextStyle>
}

interface TextFieldInputProps {
  style: StyleProp<TextStyle>
  focusedStyle: StyleProp<TextStyle>
  invalidStyle: StyleProp<TextStyle>
}

interface SharedTextFieldState {
  settings: TextFieldProps
  labelId: string
}

const SharedTextField = createContext<SharedTextFieldState | null>(null)

export function TextFieldBox({
  dimmedStyle,
  children,
  ...settings
}: TextFieldBoxProps) {
  const labelId = useId()

  return (
    <Entrance preset={settings.entrance} style={settings.style}>
      <SharedTextField value={{ settings, labelId }}>
        <View style={settings.disabled && dimmedStyle}>{children}</View>
      </SharedTextField>
    </Entrance>
  )
}

export function TextFieldCaption({ style }: TextFieldCaptionProps) {
  const { settings, labelId } = useTextField()

  if (settings.label == null) {
    return null
  }

  return (
    <Text nativeID={labelId} style={style}>
      {settings.label}
    </Text>
  )
}

export function TextFieldInput({
  style,
  focusedStyle,
  invalidStyle,
}: TextFieldInputProps) {
  const { settings, labelId } = useTextField()
  const design = useDesign()
  const spokenLabel = useSpokenLabel(settings.label)
  const [isFocused, setIsFocused] = useState(false)

  const {
    label,
    value,
    placeholder,
    onChangeText,
    onSubmitEditing,
    autoFocus = false,
    kind = 'text',
    disabled: isDisabled = false,
    invalid: isInvalid = false,
  } = settings
  const keyboardType = readKeyboardType(kind)
  const autoCapitalize = readCapitalize(kind)
  let captionId: string | undefined

  if (label != null) {
    captionId = labelId
  }

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  function handleType(nextTypedText: string) {
    onChangeText(nextTypedText)
  }

  // The app gets no key event, because it has the typed text already.
  function handleSubmit() {
    onSubmitEditing?.()
  }

  function showField(fieldLook: StyleProp<TextStyle>) {
    return (
      <TextInput
        accessibilityLabel={spokenLabel}
        accessibilityLabelledBy={captionId}
        aria-disabled={isDisabled}
        aria-invalid={isInvalid}
        autoCapitalize={autoCapitalize}
        autoFocus={autoFocus}
        editable={isDisabled == false}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={design.mutedForeground}
        secureTextEntry={kind == 'password'}
        style={fieldLook}
        value={value}
        onBlur={handleBlur}
        onChangeText={handleType}
        onFocus={handleFocus}
        onSubmitEditing={handleSubmit}
      />
    )
  }

  const wholeLook = [
    style,
    isFocused && focusedStyle,
    isInvalid && invalidStyle,
  ]

  if (Platform.OS == 'android') {
    const { frameLook, wordsLook } = splitFieldLook(wholeLook)

    // Android's own padding would push the words up.
    return (
      <View style={frameLook}>
        {showField([wordsLook, { paddingVertical: 0 }])}
      </View>
    )
  }

  return showField(wholeLook)
}

function useTextField(): SharedTextFieldState {
  const shared = useContext(SharedTextField)

  if (shared == null) {
    throw new Error('Text field parts must sit inside TextFieldBox')
  }

  return shared
}

function readKeyboardType(fieldKind: FieldKind): KeyboardTypeOptions {
  switch (fieldKind) {
    case 'email':
      return 'email-address'

    case 'number':
      return 'numeric'

    case 'telephone':
      return 'phone-pad'

    case 'url':
      return 'url'

    case 'password':
      return 'default'

    case 'text':
      return 'default'
  }
}

function readCapitalize(fieldKind: FieldKind) {
  if (fieldKind == 'text') {
    return 'sentences' as const
  }

  return 'none' as const
}

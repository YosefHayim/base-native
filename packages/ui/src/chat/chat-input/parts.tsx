// How a chat input works. How it looks is in chat-input.tsx.
import {
  createContext,
  Fragment,
  type ReactNode,
  type Ref,
  type RefObject,
  useContext,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import {
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../../design/language'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { ZERO_WIDTH_SPACE } from '../../words-and-labels/characters'
import { Text, TextInput } from '../../words-and-labels/text/text'
import { AttachmentGroup } from '../attachment/attachment'
import type { AttachmentStatus } from '../attachment/share'
import { type ChatInputWords, englishChatInputWords } from './words'

export type ChatFileStatus = 'uploading' | 'complete' | 'failed'

export interface ChatFile {
  id: string
  name: string
  kind: string
  description: string
  status: ChatFileStatus
  // The address of a small picture, shown in the place of the sign.
  picture?: string | undefined
}

export interface ChatInputInstance {
  // Puts the cursor in the field. A phone also opens the keyboard.
  focus: () => void
}

export interface ChatInputProps {
  ref?: Ref<ChatInputInstance>
  onSend: (text: string) => void
  value?: string
  defaultValue?: string
  onChangeText?: (text: string) => void
  files?: readonly ChatFile[]
  onAttach?: () => void
  onRemove?: (fileId: string) => void
  busy?: boolean
  onStop?: () => void
  actions?: ReactNode
  maxLines?: number
  disabled?: boolean
  label?: string
  placeholder?: string
  words?: SomeWords<ChatInputWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ChatInputBoxProps extends Omit<ChatInputProps, 'actions'> {
  panelStyle: StyleProp<ViewStyle>
  focusedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

// What the box knows and its parts show.
interface ChatInputState {
  words: ChatInputWords
  text: string
  files: readonly ChatFile[]
  maxLines: number
  disabled: boolean
  canSend: boolean
  canStop: boolean
  fieldRef: RefObject<TextInputInstance | null>
  changeText: (text: string) => void
  setIsFocused: (isFocused: boolean) => void
  sendMessage: () => void
  returnToField: () => void
  onAttach: (() => void) | undefined
  onRemove: ((fileId: string) => void) | undefined
  onStop: (() => void) | undefined
}

export interface ShownChatFile {
  file: ChatFile
  attachmentStatus: AttachmentStatus
  canRemove: boolean
  removeLabel: string
  onRemove: () => void
}

interface ChatInputFilesProps {
  groupStyle: StyleProp<ViewStyle>
  rowStyle: StyleProp<ViewStyle>
  children: (shownFile: ShownChatFile) => ReactNode
}

interface ChatInputAttachButtonProps {
  style: StyleProp<ViewStyle>
  circleStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface ChatInputSendOrStopProps {
  style: StyleProp<ViewStyle>
  circleStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  emptyStyle: StyleProp<ViewStyle>
  sendSign: ReactNode
  emptySign: ReactNode
  stopSign: ReactNode
}

interface RoundButtonProps {
  children: ReactNode
  disabled: boolean
  label: string
  onPress: (() => void) | undefined
  style: StyleProp<ViewStyle>
  circleStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  emptyStyle: StyleProp<ViewStyle>
}

interface ChatInputFieldProps {
  style: StyleProp<ViewStyle>
  // Its lineHeight and paddingVertical say how high one line is.
  wordsStyle: StyleProp<TextStyle>
  typedStyle: StyleProp<TextStyle>
  placeholderColor: string
}

const NO_FILES: readonly ChatFile[] = []

const SharedChatInput = createContext<ChatInputState | null>(null)

function useChatInput(): ChatInputState {
  const chatInput = useContext(SharedChatInput)

  if (chatInput == null) {
    throw new Error('A part of a chat input has to be inside ChatInputBox.')
  }

  return chatInput
}

export function ChatInputBox({
  ref,
  onSend,
  value,
  defaultValue = '',
  onChangeText,
  files = NO_FILES,
  onAttach,
  onRemove,
  busy = false,
  onStop,
  maxLines = 6,
  disabled = false,
  label,
  placeholder,
  words: passedWords,
  style,
  entrance,
  panelStyle,
  focusedStyle,
  disabledStyle,
  children,
}: ChatInputBoxProps) {
  const words = useWords('chatInput', englishChatInputWords, {
    ...passedWords,
    message: label ?? passedWords?.message,
    writeAMessage: placeholder ?? passedWords?.writeAMessage,
  })

  const [text, changeText] = useOwnValue(value, defaultValue, onChangeText)
  const [isFocused, setIsFocused] = useState(false)
  const fieldRef = useRef<TextInputInstance | null>(null)
  const canSend = canSendMessage({ text, files, busy, disabled })

  useImperativeHandle(
    ref,
    function shareField() {
      return {
        focus: function focusField() {
          fieldRef.current?.focus()
        },
      }
    },
    [],
  )

  function sendMessage() {
    if (canSend == false) {
      return
    }

    changeText('')
    onSend(text.trim())
  }

  // On a phone this would open the keyboard, so only a browser on a computer
  // brings the person back to the field.
  function returnToField() {
    if (hasMouseAndKeyboard()) {
      fieldRef.current?.focus()
    }
  }

  const chatInput = {
    words,
    text,
    files,
    maxLines,
    disabled,
    canSend,
    canStop: busy && onStop != null && disabled == false,
    fieldRef,
    changeText,
    setIsFocused,
    sendMessage,
    returnToField,
    onAttach,
    onRemove,
    onStop,
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View
        style={[
          panelStyle,
          isFocused && focusedStyle,
          disabled && disabledStyle,
        ]}
      >
        <SharedChatInput value={chatInput}>{children}</SharedChatInput>
      </View>
    </Entrance>
  )
}

// The row of attached files. It is left out while there are none.
export function ChatInputFiles({
  groupStyle,
  rowStyle,
  children,
}: ChatInputFilesProps) {
  const { words, files, disabled, onRemove, returnToField } = useChatInput()

  if (files.length == 0) {
    return null
  }

  return (
    <AttachmentGroup style={groupStyle}>
      <View style={rowStyle}>
        {files.map(function showFile(file) {
          function removeFile() {
            onRemove?.(file.id)
            returnToField()
          }

          const shownFile = children({
            file,
            attachmentStatus: readAttachmentStatus(file.status),
            canRemove: onRemove != null && disabled == false,
            removeLabel: words.removeFile(file.name),
            onRemove: removeFile,
          })

          return <Fragment key={file.id}>{shownFile}</Fragment>
        })}
      </View>
    </AttachmentGroup>
  )
}

// Only there when the app can attach a file.
export function ChatInputAttachButton({
  style,
  circleStyle,
  pressedStyle,
  children,
}: ChatInputAttachButtonProps) {
  const { words, disabled, onAttach } = useChatInput()

  if (onAttach == null) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={words.attachFile}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onAttach}
      style={style}
    >
      {function showCircle({ pressed }: PressableStateCallbackType) {
        return (
          <View style={[circleStyle, pressed && pressedStyle]}>{children}</View>
        )
      }}
    </Pressable>
  )
}

// Stops the answer while one is coming, and sends otherwise.
export function ChatInputSendOrStop({
  sendSign,
  emptySign,
  stopSign,
  ...looks
}: ChatInputSendOrStopProps) {
  const { words, canSend, canStop, onStop, sendMessage, returnToField } =
    useChatInput()

  function handleSendPress() {
    sendMessage()
    returnToField()
  }

  if (canStop) {
    return (
      <RoundButton
        {...looks}
        disabled={false}
        label={words.stop}
        onPress={onStop}
      >
        {stopSign}
      </RoundButton>
    )
  }

  return (
    <RoundButton
      {...looks}
      disabled={canSend == false}
      label={words.send}
      onPress={handleSendPress}
    >
      {canSend && sendSign}
      {canSend == false && emptySign}
    </RoundButton>
  )
}

function RoundButton({
  children,
  disabled,
  label,
  onPress,
  style,
  circleStyle,
  pressedStyle,
  emptyStyle,
}: RoundButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={style}
    >
      {function showCircle({ pressed }: PressableStateCallbackType) {
        return (
          <View
            style={[
              circleStyle,
              pressed && pressedStyle,
              disabled && emptyStyle,
            ]}
          >
            {children}
          </View>
        )
      }}
    </Pressable>
  )
}

// A phone makes the field as high as its text. A browser does not, so there the
// same words are laid out behind the field, unseen, and give it their height.
export function ChatInputField({
  style,
  wordsStyle,
  typedStyle,
  placeholderColor,
}: ChatInputFieldProps) {
  const {
    words,
    text,
    disabled,
    maxLines,
    fieldRef,
    changeText,
    setIsFocused,
    sendMessage,
  } = useChatInput()
  const { fontScale } = useWindowDimensions()
  const isWeb = Platform.OS == 'web'
  const maxHeight = readHighestField({
    wordsStyle,
    maxLines,
    fontScale,
  })

  function handleKeyPress(event: TextInputKeyPressEvent) {
    if (hasMouseAndKeyboard() && isSendKey(event.nativeEvent)) {
      event.preventDefault()
      sendMessage()
    }
  }

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  return (
    <View style={[style, { maxHeight }]}>
      {isWeb && (
        <Text aria-hidden={true} style={[wordsStyle, styles.unseenWords]}>
          {readWordsBehindField(text, words.writeAMessage)}
        </Text>
      )}

      <TextInput
        accessibilityLabel={words.message}
        aria-disabled={disabled}
        editable={disabled == false}
        multiline={true}
        onBlur={handleBlur}
        onChangeText={changeText}
        onFocus={handleFocus}
        onKeyPress={handleKeyPress}
        placeholder={words.writeAMessage}
        placeholderTextColor={placeholderColor}
        ref={fieldRef}
        style={[
          wordsStyle,
          typedStyle,
          styles.typedWords,
          isWeb && styles.overUnseenWords,
          { maxHeight },
        ]}
        submitBehavior="newline"
        value={text}
      />
    </View>
  )
}

interface FieldLines {
  wordsStyle: StyleProp<TextStyle>
  maxLines: number
  fontScale: number
}

// Larger text of the phone makes the lines higher, but not the room around them.
function readHighestField({ wordsStyle, maxLines, fontScale }: FieldLines) {
  const wordsLook = StyleSheet.flatten(wordsStyle) ?? {}
  const { paddingVertical } = wordsLook
  // The web types of Expo also allow words here.
  const lineHeight = Number(wordsLook.lineHeight ?? 0)
  let linePadding = 0

  if (typeof paddingVertical == 'number') {
    linePadding = paddingVertical
  }

  return maxLines * lineHeight * fontScale + linePadding * 2
}

const styles = StyleSheet.create({
  unseenWords: {
    opacity: 0,
    userSelect: 'none',
  },
  typedWords: {
    // Android centers a multiline field unless the text starts at the top.
    textAlignVertical: 'top',
    // The ring around the panel replaces the browser's own focus outline.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  overUnseenWords: {
    position: 'absolute',
    top: 0,
    start: 0,
    width: '100%',
    height: '100%',
  },
})

interface MessageDraft {
  text: string
  files: readonly ChatFile[]
  busy: boolean
  disabled: boolean
}

export function canSendMessage({
  text,
  files,
  busy,
  disabled,
}: MessageDraft): boolean {
  if (busy || disabled) {
    return false
  }

  const areFilesReady = files.every(function isReady(file) {
    return file.status == 'complete'
  })

  const hasContent = text.trim() != '' || files.length > 0

  return areFilesReady && hasContent
}

interface PressedKey {
  key: string
  shiftKey?: boolean
  isComposing?: boolean
  keyCode?: number
}

// Safari no longer calls it composing when Enter picks a suggested word, but
// still sends this code.
const COMPOSING_KEY_CODE = 229

export function isSendKey({
  key,
  shiftKey = false,
  isComposing = false,
  keyCode,
}: PressedKey): boolean {
  if (isComposing || keyCode == COMPOSING_KEY_CODE) {
    return false
  }

  return key == 'Enter' && shiftKey == false
}

interface MediaHost {
  matchMedia: (query: string) => { matches: boolean }
}

function canAskMedia(host: object): host is MediaHost {
  return 'matchMedia' in host && typeof host.matchMedia == 'function'
}

function hasMouseAndKeyboard(): boolean {
  const host: object = globalThis

  if (Platform.OS != 'web' || canAskMedia(host) == false) {
    return false
  }

  return host.matchMedia('(hover: hover) and (pointer: fine)').matches
}

// Without a last character a browser gives an empty last line no height.
function readWordsBehindField(text: string, placeholder: string): string {
  if (text == '') {
    return placeholder
  }

  return `${text}${ZERO_WIDTH_SPACE}`
}

function readAttachmentStatus(status: ChatFileStatus): AttachmentStatus {
  switch (status) {
    case 'uploading':
      return 'uploading'

    case 'complete':
      return 'done'

    case 'failed':
      return 'error'
  }
}

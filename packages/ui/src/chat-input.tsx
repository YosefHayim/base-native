import {
  type ReactNode,
  type Ref,
  type RefObject,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import {
  Image,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import {
  Attachment,
  AttachmentAction,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from './attachment'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { FileIcon } from './file-icon'
import type { SharedWords } from './language'
import { ArrowUpMark, CloseMark, PlusMark } from './marks'
import { Spinner } from './spinner'
import { Text, TextInput } from './text'
import { useWords } from './use-words'

export type ChatFileStatus = 'uploading' | 'complete' | 'failed'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    chatInput: ChatInputWords
  }
}

interface ChatInputWords extends Pick<SharedWords, 'send'> {
  message: string
  writeAMessage: string
  attachFile: string
  removeFile: (fileName: string) => string
  stop: string
}

const englishWords = {
  writeAMessage: 'Write a message',
  // Only heard, with a screen reader.
  message: 'Message',
  attachFile: 'Attach a file',
  removeFile(fileName: string) {
    return `Remove ${fileName}`
  },
  stop: 'Stop',
}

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

interface ChatInputProps {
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
  attachLabel?: string
  removeLabel?: string
  sendLabel?: string
  stopLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function ChatInput({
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
  actions,
  maxLines = 6,
  disabled = false,
  label,
  placeholder,
  attachLabel,
  removeLabel,
  sendLabel,
  stopLabel,
  style,
  entrance,
}: ChatInputProps) {
  const words = useWords('chatInput', englishWords, {
    message: label,
    writeAMessage: placeholder,
    attachFile: attachLabel,
    send: sendLabel,
    stop: stopLabel,
  })

  function writeRemoveLabel(fileName: string) {
    if (removeLabel != null) {
      return `${removeLabel} ${fileName}`
    }

    return words.removeFile(fileName)
  }

  const [storedText, setStoredText] = useState(defaultValue)
  const [isFocused, setIsFocused] = useState(false)
  const fieldRef = useRef<TextInputInstance | null>(null)
  const looks = useLooks(describeLooks)
  const text = value ?? storedText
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

  function changeText(nextText: string) {
    setStoredText(nextText)
    onChangeText?.(nextText)
  }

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

  function handleKeyPress(event: TextInputKeyPressEvent) {
    if (hasMouseAndKeyboard() && isSendKey(event.nativeEvent)) {
      event.preventDefault()
      sendMessage()
    }
  }

  function handleSendPress() {
    sendMessage()
    returnToField()
  }

  function handleRemove(fileId: string) {
    onRemove?.(fileId)
    returnToField()
  }

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View
        style={[
          looks.panel,
          isFocused && looks.focused,
          disabled && looks.disabled,
        ]}
      >
        {files.length > 0 && (
          <AttachmentGroup style={looks.files}>
            <View style={looks.fileRow}>
              {files.map(function showFile(file) {
                return (
                  <AttachedFile
                    canRemove={onRemove != null && disabled == false}
                    file={file}
                    key={file.id}
                    onRemove={handleRemove}
                    removeLabel={writeRemoveLabel(file.name)}
                  />
                )
              })}
            </View>
          </AttachmentGroup>
        )}

        <View style={looks.row}>
          {onAttach != null && (
            <AttachButton
              disabled={disabled}
              label={words.attachFile}
              onPress={onAttach}
            />
          )}

          {actions != null && (
            <View style={looks.ownActionsPlace}>
              <View style={looks.ownActions}>{actions}</View>
            </View>
          )}

          <GrowingField
            disabled={disabled}
            fieldRef={fieldRef}
            label={words.message}
            maxLines={maxLines}
            onBlur={handleBlur}
            onChangeText={changeText}
            onFocus={handleFocus}
            onKeyPress={handleKeyPress}
            placeholder={words.writeAMessage}
            text={text}
          />

          <SendOrStopButton
            canSend={canSend}
            canStop={busy && onStop != null && disabled == false}
            onSend={handleSendPress}
            onStop={onStop}
            sendLabel={words.send}
            stopLabel={words.stop}
          />
        </View>
      </View>
    </Entrance>
  )
}

interface AttachedFileProps {
  file: ChatFile
  canRemove: boolean
  removeLabel: string
  onRemove: (fileId: string) => void
}

function AttachedFile({
  file,
  canRemove,
  removeLabel,
  onRemove,
}: AttachedFileProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  function handleRemovePress() {
    onRemove(file.id)
  }

  return (
    <Attachment
      entrance="fade"
      size="sm"
      status={readAttachmentStatus(file.status)}
      style={looks.file}
    >
      <AttachmentMedia style={looks.fileMark}>
        {file.status == 'uploading' && <Spinner entrance="none" size="sm" />}
        {file.status != 'uploading' && file.picture != null && (
          <Image
            aria-hidden={true}
            source={{ uri: file.picture }}
            style={looks.filePicture}
          />
        )}
        {file.status != 'uploading' && file.picture == null && (
          <FileIcon entrance="none" kind={file.kind} size="sm" />
        )}
      </AttachmentMedia>

      <AttachmentContent style={looks.fileWords}>
        <AttachmentTitle>{file.name}</AttachmentTitle>
        <AttachmentDescription>{file.description}</AttachmentDescription>
      </AttachmentContent>

      {canRemove && (
        <AttachmentAction
          label={removeLabel}
          onPress={handleRemovePress}
          style={looks.touchArea}
        >
          <CloseMark color={design.mutedForeground} />
        </AttachmentAction>
      )}
    </Attachment>
  )
}

interface AttachButtonProps {
  disabled: boolean
  label: string
  onPress: () => void
}

function AttachButton({ disabled, label, onPress }: AttachButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[looks.touchArea, looks.attachButton]}
    >
      {function showCircle({ pressed }: PressableStateCallbackType) {
        return (
          <View style={[looks.circle, pressed && looks.quietPressed]}>
            <PlusMark color={design.mutedForeground} size={20} />
          </View>
        )
      }}
    </Pressable>
  )
}

interface SendOrStopButtonProps {
  canSend: boolean
  canStop: boolean
  onSend: () => void
  onStop: (() => void) | undefined
  sendLabel: string
  stopLabel: string
}

function SendOrStopButton({
  canSend,
  canStop,
  onSend,
  onStop,
  sendLabel,
  stopLabel,
}: SendOrStopButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  if (canStop) {
    return (
      <RoundButton disabled={false} label={stopLabel} onPress={onStop}>
        <View style={looks.stopMark} />
      </RoundButton>
    )
  }

  return (
    <RoundButton disabled={canSend == false} label={sendLabel} onPress={onSend}>
      {canSend && <ArrowUpMark color={design.primaryForeground} size={18} />}
      {canSend == false && (
        <ArrowUpMark color={design.mutedForeground} size={18} />
      )}
    </RoundButton>
  )
}

interface RoundButtonProps {
  children: ReactNode
  disabled: boolean
  label: string
  onPress: (() => void) | undefined
}

function RoundButton({ children, disabled, label, onPress }: RoundButtonProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={looks.touchArea}
    >
      {function showCircle({ pressed }: PressableStateCallbackType) {
        return (
          <View
            style={[
              looks.circle,
              looks.filled,
              pressed && looks.filledPressed,
              disabled && looks.empty,
            ]}
          >
            {children}
          </View>
        )
      }}
    </Pressable>
  )
}

interface GrowingFieldProps {
  disabled: boolean
  fieldRef: RefObject<TextInputInstance | null>
  label: string
  maxLines: number
  onBlur: () => void
  onChangeText: (text: string) => void
  onFocus: () => void
  onKeyPress: (event: TextInputKeyPressEvent) => void
  placeholder: string
  text: string
}

// A phone makes the field as high as its text. A browser does not, so there the
// same words are laid out behind the field, unseen, and give it their height.
function GrowingField({
  disabled,
  fieldRef,
  label,
  maxLines,
  onBlur,
  onChangeText,
  onFocus,
  onKeyPress,
  placeholder,
  text,
}: GrowingFieldProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const { fontScale } = useWindowDimensions()
  const isWeb = Platform.OS == 'web'
  const lineHeight = readLineHeight(design) * fontScale
  const maxHeight = maxLines * lineHeight + readLinePadding(design) * 2

  return (
    <View style={[looks.field, { maxHeight }]}>
      {isWeb && (
        <Text aria-hidden={true} style={[looks.words, looks.unseenWords]}>
          {readWordsBehindField(text, placeholder)}
        </Text>
      )}

      <TextInput
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        editable={disabled == false}
        multiline={true}
        onBlur={onBlur}
        onChangeText={onChangeText}
        onFocus={onFocus}
        onKeyPress={onKeyPress}
        placeholder={placeholder}
        placeholderTextColor={design.mutedForeground}
        ref={fieldRef}
        style={[
          looks.words,
          looks.typedWords,
          isWeb && looks.overUnseenWords,
          { maxHeight },
        ]}
        submitBehavior="newline"
        value={text}
      />
    </View>
  )
}

const NO_FILES: readonly ChatFile[] = []
const SMALLEST_TOUCH_AREA = 44
const PANEL_PADDING = 4
const ZERO_WIDTH_SPACE = '\u200b'

function readTouchArea(design: Design): number {
  return Math.max(SMALLEST_TOUCH_AREA, design.controlHeight)
}

function readLineHeight(design: Design): number {
  return Math.round(design.bodySize * 1.5)
}

// One line is exactly as high as the buttons beside it.
function readLinePadding(design: Design): number {
  return (readTouchArea(design) - readLineHeight(design)) / 2
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
    },
    panel: {
      overflow: 'hidden',
      padding: PANEL_PADDING,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      // An unseen ring. When iOS gets its first shadow on focus, it moves the
      // field to another container, and the keyboard closes again.
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          color: design.transparent,
        },
      ],
    },
    focused: {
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
    disabled: {
      opacity: design.disabledOpacity,
    },
    // The row reaches the panel's edges, so a file scrolls away under them.
    files: {
      alignSelf: 'stretch',
      maxWidth: 'auto',
      marginHorizontal: -PANEL_PADDING,
    },
    fileRow: {
      flexDirection: 'row',
      gap: design.actionGap,
      paddingHorizontal: PANEL_PADDING * 2,
      paddingVertical: PANEL_PADDING,
    },
    file: {
      width: 224,
      gap: design.actionGap,
      paddingStart: design.actionGap,
      paddingEnd: 0,
      paddingVertical: 4,
    },
    fileMark: {
      width: 32,
      height: 32,
      backgroundColor: design.transparent,
    },
    filePicture: {
      width: 32,
      height: 32,
      borderRadius: 8,
    },
    fileWords: {
      flex: 1,
      gap: 0,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'flex-end',
    },
    ownActionsPlace: {
      minHeight: readTouchArea(design),
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    ownActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    // Brings the text closer to the plus, which is much smaller than its button.
    attachButton: {
      marginEnd: -6,
    },
    touchArea: {
      width: readTouchArea(design),
      height: readTouchArea(design),
      alignItems: 'center',
      justifyContent: 'center',
    },
    circle: {
      width: design.controlHeight,
      height: design.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.controlHeight / 2,
    },
    quietPressed: {
      backgroundColor: design.secondary,
    },
    filled: {
      backgroundColor: design.primary,
    },
    filledPressed: {
      backgroundColor: design.primaryPressed,
    },
    empty: {
      backgroundColor: design.secondary,
    },
    stopMark: {
      width: 12,
      height: 12,
      borderRadius: 3,
      backgroundColor: design.primaryForeground,
    },
    field: {
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
    },
    words: {
      paddingHorizontal: design.actionGap,
      paddingVertical: readLinePadding(design),
      fontSize: design.bodySize,
      lineHeight: readLineHeight(design),
    },
    unseenWords: {
      opacity: 0,
      userSelect: 'none',
    },
    typedWords: {
      color: design.foreground,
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

  return looks
}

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

function readAttachmentStatus(status: ChatFileStatus) {
  switch (status) {
    case 'uploading':
      return 'uploading'

    case 'complete':
      return 'done'

    case 'failed':
      return 'error'
  }
}

prepareLooks(describeLooks)

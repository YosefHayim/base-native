// How an upload list works. How it looks is in file-upload.tsx.
import { createContext, type ReactNode, useContext, useEffect } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../../design/language'
import { keepBetween } from '../../device/keep-between'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { englishFileUploadWords, type FileUploadWords } from './words'

export type UploadStatus = 'uploading' | 'complete' | 'failed'

export interface UploadFile {
  id: string
  name: string
  // Such as pdf or image. It picks the icon.
  kind: string
  byteCount: number
  // From 0 to 100.
  progress: number
  status: UploadStatus
  // Says more than the status does, such as "Too large".
  statusLabel?: string
}

export interface FileUploadProps {
  prompt?: string
  hint?: string
  retryLabel?: string
  files: readonly UploadFile[]
  onPress: () => void
  onRemove: (fileId: string) => void
  onRetry: (fileId: string) => void
  disabled?: boolean
  words?: SomeWords<FileUploadWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface UploadActions {
  isDisabled: boolean
  words: FileUploadWords
  onRemove: (fileId: string) => void
  onRetry: (fileId: string) => void
}

const SharedUploadActions = createContext<UploadActions | null>(null)

function useUploadActions() {
  const actions = useContext(SharedUploadActions)

  if (actions == null) {
    throw new Error('A file row belongs inside a FileUpload.')
  }

  return actions
}

interface UploadListProps {
  children: ReactNode
  disabled?: boolean
  words?: SomeWords<FileUploadWords>
  onRemove: (fileId: string) => void
  onRetry: (fileId: string) => void
  entrance?: EntrancePreset
  style: StyleProp<ViewStyle>
}

export function UploadList({
  children,
  disabled = false,
  words: passedWords,
  onRemove,
  onRetry,
  entrance,
  style,
}: UploadListProps) {
  const words = useWords('fileUpload', englishFileUploadWords, passedWords)
  const actions = { isDisabled: disabled, words, onRemove, onRetry }

  return (
    <SharedUploadActions value={actions}>
      <Entrance preset={entrance} style={style}>
        {children}
      </Entrance>
    </SharedUploadActions>
  )
}

interface UploadButtonStyles {
  style?: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
}

interface UploadAddButtonProps extends UploadButtonStyles {
  children: ReactNode
  label: string
  onPress: () => void
}

export function UploadAddButton({
  children,
  label,
  onPress,
  style,
  pressedStyle,
  disabledStyle,
}: UploadAddButtonProps) {
  const { isDisabled } = useUploadActions()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      style={function pickAddLook({ pressed }) {
        return [style, pressed && pressedStyle, isDisabled && disabledStyle]
      }}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

interface UploadStatusLineProps {
  children: ReactNode
  style: StyleProp<TextStyle>
}

export function UploadStatusText({ children, style }: UploadStatusLineProps) {
  return (
    <Text aria-live="polite" style={style}>
      {children}
    </Text>
  )
}

interface UploadRetryButtonProps extends UploadButtonStyles {
  children: ReactNode
  fileId: string
}

export function UploadRetryButton({
  children,
  fileId,
  style,
  pressedStyle,
  disabledStyle,
}: UploadRetryButtonProps) {
  const { isDisabled, onRetry } = useUploadActions()

  function handleRetryPress() {
    onRetry(fileId)
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      hitSlop={FINGER_ROOM}
      style={function pickRetryLook({ pressed }) {
        return [style, pressed && pressedStyle, isDisabled && disabledStyle]
      }}
      onPress={handleRetryPress}
    >
      {children}
    </Pressable>
  )
}

interface UploadRemoveButtonProps extends UploadButtonStyles {
  children: ReactNode
  file: UploadFile
}

export function UploadRemoveButton({
  children,
  file,
  style,
  pressedStyle,
  disabledStyle,
}: UploadRemoveButtonProps) {
  const { isDisabled, words, onRemove } = useUploadActions()

  function handleRemovePress() {
    onRemove(file.id)
  }

  return (
    <Pressable
      accessibilityLabel={words.removeFile(file.name)}
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      hitSlop={FINGER_ROOM}
      style={function pickRemoveLook({ pressed }) {
        return [style, pressed && pressedStyle, isDisabled && disabledStyle]
      }}
      onPress={handleRemovePress}
    >
      {children}
    </Pressable>
  )
}

interface ArrivalLineProps {
  file: UploadFile
  lineStyle: StyleProp<ViewStyle>
  inkStyle: StyleProp<ViewStyle>
}

// The line under a file. Its ink goes as far as the file has arrived.
export function ArrivalLine({ file, lineStyle, inkStyle }: ArrivalLineProps) {
  const progress = readShownProgress(file)
  const timeScale = useTimeScale()
  const arrived = useAnimatedValue(progress)

  useEffect(
    function drawFurther() {
      const drawing = Animated.timing(arrived, {
        toValue: progress,
        duration: DRAWING_MILLISECONDS * timeScale,
        // The native driver can't change a width.
        useNativeDriver: false,
      })

      drawing.start()

      return function stopDrawing() {
        drawing.stop()
      }
    },
    [arrived, progress, timeScale],
  )

  const width = arrived.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  })

  return (
    <View
      accessibilityLabel={file.name}
      accessibilityRole="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      style={lineStyle}
    >
      <Animated.View style={[inkStyle, { width }]} />
    </View>
  )
}

// A file that has arrived has its whole line, whatever number the app still has.
export function readShownProgress({
  status,
  progress,
}: Pick<UploadFile, 'status' | 'progress'>): number {
  if (status == 'complete') {
    return 100
  }

  return keepBetween(progress, 0, 100)
}

export function readByteLabel(byteCount: number): string {
  if (byteCount < BYTES_IN_KILOBYTE) {
    return `${byteCount} B`
  }

  if (byteCount < BYTES_IN_MEGABYTE) {
    return `${Math.round(byteCount / BYTES_IN_KILOBYTE)} KB`
  }

  return `${Math.round(byteCount / BYTES_IN_MEGABYTE)} MB`
}

const BYTES_IN_KILOBYTE = 1024
const BYTES_IN_MEGABYTE = BYTES_IN_KILOBYTE * 1024
const FINGER_ROOM = 8
const DRAWING_MILLISECONDS = 200

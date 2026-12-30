import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { keepBetween } from '../device/keep-between'
import { useWords } from '../hooks/use-words'
import { FileIcon } from '../icons/file-icon'
import { CloseIcon } from '../icons/single/close-glyph'
import { PlusIcon } from '../icons/single/plus-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { ArrivalLine } from './file-upload-line'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    fileUpload: FileUploadWords
  }
}

interface FileUploadWords {
  removeFile: (fileName: string) => string
}

const englishWords = {
  // Only heard, with a screen reader.
  removeFile: function writeRemoveFile(fileName: string) {
    return `Remove ${fileName}`
  },
}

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
  statusLabel: string
}

interface FileUploadProps {
  prompt: string
  hint: string
  retryLabel: string
  files: readonly UploadFile[]
  onPress: () => void
  onRemove: (fileId: string) => void
  onRetry: (fileId: string) => void
  disabled?: boolean
  words?: SomeWords<FileUploadWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function FileUpload({
  prompt,
  hint,
  retryLabel,
  files,
  onPress,
  onRemove,
  onRetry,
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: FileUploadProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useWords('fileUpload', englishWords, passedWords)

  function pickAddLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.row,
      styles.addRow,
      pressed && styles.pressed,
      disabled && styles.disabled,
    ]
  }

  return (
    <Entrance preset={entrance} style={[styles.list, style]}>
      <Pressable
        accessibilityLabel={prompt}
        accessibilityRole="button"
        aria-disabled={disabled}
        disabled={disabled}
        style={pickAddLook}
        onPress={onPress}
      >
        <View style={styles.plusPlate}>
          <PlusIcon color={design.foreground} width={16} />
        </View>

        <View style={styles.words}>
          <Text style={styles.name}>{prompt}</Text>
          <Text style={styles.detail}>{hint}</Text>
        </View>
      </Pressable>

      {files.map(function showFile(file) {
        return (
          <FileRow
            key={file.id}
            file={file}
            isDisabled={disabled}
            removeName={words.removeFile(file.name)}
            retryLabel={retryLabel}
            onRemove={onRemove}
            onRetry={onRetry}
          />
        )
      })}
    </Entrance>
  )
}

interface FileRowProps {
  file: UploadFile
  isDisabled: boolean
  retryLabel: string
  removeName: string
  onRemove: (fileId: string) => void
  onRetry: (fileId: string) => void
}

function FileRow({
  file,
  isDisabled,
  retryLabel,
  removeName,
  onRemove,
  onRetry,
}: FileRowProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const hasFailed = file.status == 'failed'

  function handleRemovePress() {
    onRemove(file.id)
  }

  function handleRetryPress() {
    onRetry(file.id)
  }

  return (
    <View style={styles.row}>
      <FileIcon entrance="none" kind={file.kind} />

      <View style={styles.words}>
        <Text numberOfLines={2} style={styles.name}>
          {file.name}
        </Text>

        <View style={styles.statusAndSize}>
          <View style={styles.statusAndRetry}>
            <Text
              aria-live="polite"
              style={[
                styles.detail,
                styles.status,
                hasFailed && styles.failure,
              ]}
            >
              {file.statusLabel}
            </Text>

            {hasFailed && (
              <Pressable
                accessibilityRole="button"
                aria-disabled={isDisabled}
                disabled={isDisabled}
                hitSlop={FINGER_ROOM}
                style={function pickRetryLook({ pressed }) {
                  return [
                    pressed && styles.pressed,
                    isDisabled && styles.disabled,
                  ]
                }}
                onPress={handleRetryPress}
              >
                <Text style={styles.retry}>{retryLabel}</Text>
              </Pressable>
            )}
          </View>

          <Text style={styles.detail}>{readByteLabel(file.byteCount)}</Text>
        </View>
      </View>

      <Pressable
        accessibilityLabel={removeName}
        accessibilityRole="button"
        aria-disabled={isDisabled}
        disabled={isDisabled}
        hitSlop={FINGER_ROOM}
        style={function pickRemoveLook({ pressed }) {
          return [
            styles.remove,
            pressed && styles.pressed,
            isDisabled && styles.disabled,
          ]
        }}
        onPress={handleRemovePress}
      >
        <CloseIcon color={design.mutedForeground} width={16} />
      </Pressable>

      <ArrivalLine
        fileName={file.name}
        hasFailed={hasFailed}
        progress={readShownProgress(file)}
      />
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
// As large as the icon of a file, so every row starts its words in one line.
const PLATE_SIDE = 40

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    list: {
      width: '100%',
      maxWidth: design.dialogMaxWidth,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap - design.captionGap,
      padding: design.fieldPaddingHorizontal,
    },
    addRow: {
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    pressed: {
      opacity: 0.6,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    plusPlate: {
      alignItems: 'center',
      justifyContent: 'center',
      width: PLATE_SIDE,
      height: PLATE_SIDE,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    words: {
      flex: 1,
      minWidth: 0,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      fontWeight: '500',
    },
    detail: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    statusAndSize: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
    statusAndRetry: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.actionGap,
    },
    status: {
      flexShrink: 1,
    },
    failure: {
      color: design.destructiveInk,
    },
    retry: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      fontWeight: '500',
      textDecorationLine: 'underline',
    },
    remove: {
      alignItems: 'center',
      justifyContent: 'center',
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      borderRadius: design.radiusMedium,
    },
  })

  return styles
}

prepareStyles(createStyles)

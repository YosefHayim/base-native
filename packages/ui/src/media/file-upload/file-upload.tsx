import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { useWords } from '../../hooks/use-words'
import { FileIcon } from '../../icons/file-icon/file-icon'
import { CloseIcon } from '../../icons/single/close-glyph'
import { PlusIcon } from '../../icons/single/plus-glyph'
import { Text } from '../../words-and-labels/text/text'
import {
  ArrivalLine,
  type FileUploadProps,
  readByteLabel,
  UploadAddButton,
  type UploadFile,
  UploadList,
  UploadRemoveButton,
  UploadRetryButton,
  UploadStatusText,
} from './parts'
import { englishFileUploadWords, type FileUploadWords } from './words'

export {
  readByteLabel,
  readShownProgress,
  type UploadFile,
  type UploadStatus,
} from './parts'

export function FileUpload({
  prompt,
  hint,
  retryLabel,
  files,
  words: passedWords,
  onPress,
  style,
  ...settings
}: FileUploadProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useWords('fileUpload', englishFileUploadWords, {
    ...passedWords,
    addFile: prompt ?? passedWords?.addFile,
    tryAgain: retryLabel ?? passedWords?.tryAgain,
  })

  return (
    <UploadList {...settings} style={[styles.list, style]} words={words}>
      <UploadAddButton
        label={words.addFile}
        style={[styles.row, styles.addRow]}
        pressedStyle={styles.pressed}
        disabledStyle={styles.disabled}
        onPress={onPress}
      >
        <View style={styles.plusPlate}>
          <PlusIcon color={design.foreground} width={ICON_WIDTH} />
        </View>

        <View style={styles.words}>
          <Text style={styles.name}>{words.addFile}</Text>
          {hint != null && <Text style={styles.detail}>{hint}</Text>}
        </View>
      </UploadAddButton>

      {files.map(function showFile(file) {
        return <FileRow key={file.id} file={file} words={words} />
      })}
    </UploadList>
  )
}

interface FileRowProps {
  file: UploadFile
  words: FileUploadWords
}

function FileRow({ file, words }: FileRowProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const hasFailed = file.status == 'failed'

  return (
    <View style={styles.row}>
      <FileIcon entrance="none" kind={file.kind} />

      <View style={styles.words}>
        <Text numberOfLines={2} style={styles.name}>
          {file.name}
        </Text>

        <View style={styles.statusAndSize}>
          <View style={styles.statusAndRetry}>
            <UploadStatusText
              style={[
                styles.detail,
                styles.status,
                hasFailed && styles.failure,
              ]}
            >
              {file.statusLabel ?? words[file.status]}
            </UploadStatusText>

            {hasFailed && (
              <UploadRetryButton
                fileId={file.id}
                pressedStyle={styles.pressed}
                disabledStyle={styles.disabled}
              >
                <Text style={styles.retry}>{words.tryAgain}</Text>
              </UploadRetryButton>
            )}
          </View>

          <Text style={styles.detail}>{readByteLabel(file.byteCount)}</Text>
        </View>
      </View>

      <UploadRemoveButton
        file={file}
        style={styles.remove}
        pressedStyle={styles.pressed}
        disabledStyle={styles.disabled}
      >
        <CloseIcon color={design.mutedForeground} width={ICON_WIDTH} />
      </UploadRemoveButton>

      <ArrivalLine
        file={file}
        lineStyle={styles.line}
        inkStyle={[styles.ink, hasFailed && styles.stoppedInk]}
      />
    </View>
  )
}

const ICON_WIDTH = 16
const PRESSED_OPACITY = 0.6
// As large as the icon of a file, so every row starts its words in one line.
const PLATE_SIDE = 40
const LINE_HEIGHT = 2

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
      opacity: PRESSED_OPACITY,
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
    // The line under a file, and the ink that shows how far it has arrived.
    line: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      height: LINE_HEIGHT,
      backgroundColor: design.border,
    },
    ink: {
      height: LINE_HEIGHT,
      backgroundColor: design.foreground,
    },
    stoppedInk: {
      backgroundColor: design.destructive,
    },
  })

  return styles
}

prepareStyles(createStyles)

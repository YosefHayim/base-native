import { Image, StyleSheet, View } from 'react-native'

import { drawFocusRing } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Spinner } from '../feedback/spinner'
import { FileIcon } from '../icons/file-icon'
import { ArrowUpIcon } from '../icons/single/arrow-up-glyph'
import { CloseIcon } from '../icons/single/close-glyph'
import { PlusIcon } from '../icons/single/plus-glyph'
import {
  Attachment,
  AttachmentAction,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from './attachment'
import {
  ChatInputAttachButton,
  ChatInputBox,
  ChatInputField,
  ChatInputFiles,
  type ChatInputProps,
  ChatInputSendOrStop,
  type ShownChatFile,
} from './chat-input-parts'

export type {
  ChatFile,
  ChatFileStatus,
  ChatInputInstance,
} from './chat-input-parts'
export { canSendMessage, isSendKey } from './chat-input-parts'

export function ChatInput({ actions, style, ...settings }: ChatInputProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <ChatInputBox
      {...settings}
      disabledStyle={styles.disabled}
      focusedStyle={styles.focused}
      panelStyle={styles.panel}
      style={[styles.outside, style]}
    >
      <ChatInputFiles groupStyle={styles.files} rowStyle={styles.fileRow}>
        {function showFile(shownFile) {
          return <AttachedFile {...shownFile} />
        }}
      </ChatInputFiles>

      <View style={styles.row}>
        <ChatInputAttachButton
          circleStyle={styles.circle}
          pressedStyle={styles.quietPressed}
          style={[styles.touchArea, styles.attachButton]}
        >
          <PlusIcon color={design.mutedForeground} width={20} />
        </ChatInputAttachButton>

        {actions != null && (
          <View style={styles.ownActionsPlace}>
            <View style={styles.ownActions}>{actions}</View>
          </View>
        )}

        <ChatInputField
          placeholderColor={design.mutedForeground}
          style={styles.field}
          typedStyle={styles.typedWords}
          wordsStyle={styles.words}
        />

        <ChatInputSendOrStop
          circleStyle={[styles.circle, styles.filled]}
          emptySign={<ArrowUpIcon color={design.mutedForeground} width={18} />}
          emptyStyle={styles.empty}
          pressedStyle={styles.filledPressed}
          sendSign={<ArrowUpIcon color={design.primaryForeground} width={18} />}
          stopSign={<View style={styles.stopMark} />}
          style={styles.touchArea}
        />
      </View>
    </ChatInputBox>
  )
}

function AttachedFile({
  file,
  attachmentStatus,
  canRemove,
  removeLabel,
  onRemove,
}: ShownChatFile) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Attachment
      entrance="fade"
      size="sm"
      status={attachmentStatus}
      style={styles.file}
    >
      <AttachmentMedia style={styles.fileMark}>
        {file.status == 'uploading' && <Spinner entrance="none" size="sm" />}
        {file.status != 'uploading' && file.picture != null && (
          <Image
            aria-hidden={true}
            source={{ uri: file.picture }}
            style={styles.filePicture}
          />
        )}
        {file.status != 'uploading' && file.picture == null && (
          <FileIcon entrance="none" kind={file.kind} size="sm" />
        )}
      </AttachmentMedia>

      <AttachmentContent style={styles.fileWords}>
        <AttachmentTitle>{file.name}</AttachmentTitle>
        <AttachmentDescription>{file.description}</AttachmentDescription>
      </AttachmentContent>

      {canRemove && (
        <AttachmentAction
          label={removeLabel}
          onPress={onRemove}
          style={styles.touchArea}
        >
          <CloseIcon color={design.mutedForeground} width={16} />
        </AttachmentAction>
      )}
    </Attachment>
  )
}

const SMALLEST_TOUCH_AREA = 44
const PANEL_PADDING = 4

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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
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
    typedWords: {
      color: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)

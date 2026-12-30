import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react'
import {
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

type AttachmentStatus = 'idle' | 'uploading' | 'processing' | 'error' | 'done'

type AttachmentSize = 'md' | 'sm' | 'xs'

type AttachmentOrientation = 'horizontal' | 'vertical'

type AttachmentMediaVariant = 'icon' | 'image'

type AttachmentBorderLook =
  Styles['borderIdle'] | Styles['borderQuiet'] | Styles['borderError']

type AttachmentDirectionLook =
  Styles['directionRow'] | Styles['directionColumn']

type AttachmentTextSize = Styles['textDefault'] | Styles['textCompact']

type DescriptionColor = Styles['descriptionQuiet'] | Styles['descriptionError']

interface AttachmentShare {
  phase: AttachmentStatus
  size: AttachmentSize
}

interface AttachmentProps {
  children: ReactNode
  status?: AttachmentStatus
  size?: AttachmentSize
  orientation?: AttachmentOrientation
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface AttachmentGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AttachmentMediaProps {
  children: ReactNode
  variant?: AttachmentMediaVariant
  style?: StyleProp<ViewStyle>
}

interface AttachmentContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AttachmentTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface AttachmentDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface AttachmentActionsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AttachmentActionProps {
  children: ReactNode
  label?: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface AttachmentTriggerProps {
  children?: ReactNode
  // Only heard, with a screen reader, such as "Open the quote".
  label?: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function Attachment({
  children,
  status = 'done',
  size = 'md',
  orientation = 'horizontal',
  style,
  entrance,
}: AttachmentProps) {
  const styles = useStyles(createStyles)
  const chosenBorder = pickAttachmentBorder(status, styles)
  const chosenDirection = pickAttachmentDirection(orientation, styles)
  const attachmentLook = [styles.plate, chosenDirection, chosenBorder, style]

  return (
    <Entrance preset={entrance}>
      <SharedAttachment value={{ phase: status, size }}>
        <View style={attachmentLook}>{children}</View>
      </SharedAttachment>
    </Entrance>
  )
}

export function AttachmentGroup({ children, style }: AttachmentGroupProps) {
  const styles = useStyles(createStyles)

  return (
    <ScrollView
      contentContainerStyle={styles.groupContent}
      horizontal
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}
      style={[styles.group, style]}
    >
      {children}
    </ScrollView>
  )
}

export function AttachmentMedia({
  children,
  variant = 'icon',
  style,
}: AttachmentMediaProps): ReactElement {
  const styles = useStyles(createStyles)

  switch (variant) {
    case 'icon':
      return (
        <View style={[styles.media, styles.mediaIcon, style]}>{children}</View>
      )

    case 'image':
      return (
        <View style={[styles.media, styles.mediaImage, style]}>
          <View style={styles.mediaFill}>{children}</View>
        </View>
      )
  }
}

export function AttachmentContent({ children, style }: AttachmentContentProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.content, style]}>{children}</View>
}

export function AttachmentTitle({ children, style }: AttachmentTitleProps) {
  const styles = useStyles(createStyles)
  const attachmentShare = useContext(SharedAttachment)
  const chosenTitleSize = pickAttachmentTextSize(attachmentShare.size, styles)
  const titleLook = [styles.title, chosenTitleSize, style]

  return (
    <Text numberOfLines={1} style={titleLook}>
      {children}
    </Text>
  )
}

export function AttachmentDescription({
  children,
  style,
}: AttachmentDescriptionProps) {
  const styles = useStyles(createStyles)
  const attachmentShare = useContext(SharedAttachment)
  const chosenColor = pickDescriptionColor(attachmentShare.phase, styles)
  const descriptionLook = [styles.description, chosenColor, style]

  return (
    <Text numberOfLines={1} style={descriptionLook}>
      {children}
    </Text>
  )
}

export function AttachmentActions({ children, style }: AttachmentActionsProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.actions, style]}>{children}</View>
}

export function AttachmentAction({
  children,
  label,
  onPress,
  style,
}: AttachmentActionProps) {
  const styles = useStyles(createStyles)

  function handleActionPress() {
    if (onPress == null) {
      return
    }

    onPress()
  }

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [styles.actionHit, styles.actionPressed, style]
    }

    return [styles.actionHit, style]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={handleActionPress}
      style={pickPressedLook}
    >
      {children}
    </Pressable>
  )
}

export function AttachmentTrigger({
  children,
  label,
  onPress,
  style,
}: AttachmentTriggerProps) {
  const styles = useStyles(createStyles)

  function handleTriggerPress() {
    if (onPress == null) {
      return
    }

    onPress()
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={handleTriggerPress}
      style={[styles.trigger, style]}
    >
      {children}
    </Pressable>
  )
}

const triggerLayer = 1
const actionLayer = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.actionGap,
      borderWidth: 1,
      borderRadius: design.radiusLarge,
      backgroundColor: design.card,
    },
    directionRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    directionColumn: {
      flexDirection: 'column',
    },
    borderIdle: {
      borderStyle: 'dashed',
      borderColor: design.border,
    },
    borderQuiet: {
      borderStyle: 'solid',
      borderColor: design.border,
    },
    borderError: {
      borderStyle: 'solid',
      borderColor: design.destructive,
    },
    textDefault: {
      fontSize: design.bodySize,
    },
    textCompact: {
      fontSize: design.labelSize,
    },
    group: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      flexGrow: 0,
    },
    groupContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    media: {
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
    },
    mediaIcon: {
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.secondary,
    },
    mediaImage: {
      backgroundColor: design.transparent,
    },
    mediaFill: {
      flex: 1,
      alignSelf: 'stretch',
      width: '100%',
      height: '100%',
    },
    content: {
      flexDirection: 'column',
      flexShrink: 1,
      minWidth: 0,
      gap: design.captionGap,
    },
    title: {
      color: design.foreground,
      fontWeight: '500',
    },
    description: {
      fontSize: design.labelSize,
    },
    descriptionQuiet: {
      color: design.mutedForeground,
    },
    descriptionError: {
      color: design.destructiveInk,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 0,
      gap: design.actionGap,
      zIndex: actionLayer,
    },
    actionHit: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: design.controlHeightSmall,
      minHeight: design.controlHeightSmall,
      borderRadius: design.radiusMedium,
    },
    actionPressed: {
      backgroundColor: design.secondary,
    },
    trigger: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      bottom: 0,
      zIndex: triggerLayer,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickAttachmentBorder(
  phase: AttachmentStatus,
  styles: Styles,
): AttachmentBorderLook {
  switch (phase) {
    case 'idle':
      return styles.borderIdle

    case 'uploading':
      return styles.borderQuiet

    case 'processing':
      return styles.borderQuiet

    case 'error':
      return styles.borderError

    case 'done':
      return styles.borderQuiet
  }
}

function pickAttachmentDirection(
  orientation: AttachmentOrientation,
  styles: Styles,
): AttachmentDirectionLook {
  switch (orientation) {
    case 'horizontal':
      return styles.directionRow

    case 'vertical':
      return styles.directionColumn
  }
}

function pickAttachmentTextSize(
  size: AttachmentSize,
  styles: Styles,
): AttachmentTextSize {
  switch (size) {
    case 'md':
      return styles.textDefault

    case 'sm':
      return styles.textCompact

    case 'xs':
      return styles.textCompact
  }
}

function pickDescriptionColor(
  phase: AttachmentStatus,
  styles: Styles,
): DescriptionColor {
  switch (phase) {
    case 'idle':
      return styles.descriptionQuiet

    case 'uploading':
      return styles.descriptionQuiet

    case 'processing':
      return styles.descriptionQuiet

    case 'error':
      return styles.descriptionError

    case 'done':
      return styles.descriptionQuiet
  }
}

// A View does not pass the phase or the size down to its text.
const SharedAttachment = createContext<AttachmentShare>({
  phase: 'done',
  size: 'md',
})

prepareStyles(createStyles)

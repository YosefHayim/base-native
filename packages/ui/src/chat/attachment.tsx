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
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'

type AttachmentStatus = 'idle' | 'uploading' | 'processing' | 'error' | 'done'

type AttachmentSize = 'md' | 'sm' | 'xs'

type AttachmentOrientation = 'horizontal' | 'vertical'

type AttachmentMediaVariant = 'icon' | 'image'

type AttachmentBorderLook =
  Looks['borderIdle'] | Looks['borderQuiet'] | Looks['borderError']

type AttachmentDirectionLook = Looks['directionRow'] | Looks['directionColumn']

type AttachmentTextSize = Looks['textDefault'] | Looks['textCompact']

type DescriptionColor = Looks['descriptionQuiet'] | Looks['descriptionError']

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
  const looks = useLooks(describeLooks)
  const chosenBorder = pickAttachmentBorder(status, looks)
  const chosenDirection = pickAttachmentDirection(orientation, looks)
  const attachmentLook = [looks.plate, chosenDirection, chosenBorder, style]

  return (
    <Entrance preset={entrance}>
      <sharedAttachment.Provider value={{ phase: status, size }}>
        <View style={attachmentLook}>{children}</View>
      </sharedAttachment.Provider>
    </Entrance>
  )
}

export function AttachmentGroup({ children, style }: AttachmentGroupProps) {
  const looks = useLooks(describeLooks)

  return (
    <ScrollView
      contentContainerStyle={looks.groupContent}
      horizontal
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}
      style={[looks.group, style]}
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
  const looks = useLooks(describeLooks)

  switch (variant) {
    case 'icon':
      return (
        <View style={[looks.media, looks.mediaIcon, style]}>{children}</View>
      )

    case 'image':
      return (
        <View style={[looks.media, looks.mediaImage, style]}>
          <View style={looks.mediaFill}>{children}</View>
        </View>
      )
  }
}

export function AttachmentContent({ children, style }: AttachmentContentProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.content, style]}>{children}</View>
}

export function AttachmentTitle({ children, style }: AttachmentTitleProps) {
  const looks = useLooks(describeLooks)
  const attachmentShare = useContext(sharedAttachment)
  const chosenTitleSize = pickAttachmentTextSize(attachmentShare.size, looks)
  const titleLook = [looks.title, chosenTitleSize, style]
  const titleLineCount = 1

  return (
    <Text numberOfLines={titleLineCount} style={titleLook}>
      {children}
    </Text>
  )
}

export function AttachmentDescription({
  children,
  style,
}: AttachmentDescriptionProps) {
  const looks = useLooks(describeLooks)
  const attachmentShare = useContext(sharedAttachment)
  const chosenColor = pickDescriptionColor(attachmentShare.phase, looks)
  const descriptionLook = [looks.description, chosenColor, style]
  const descriptionLineCount = 1

  return (
    <Text numberOfLines={descriptionLineCount} style={descriptionLook}>
      {children}
    </Text>
  )
}

export function AttachmentActions({ children, style }: AttachmentActionsProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.actions, style]}>{children}</View>
}

export function AttachmentAction({
  children,
  label,
  onPress,
  style,
}: AttachmentActionProps) {
  const looks = useLooks(describeLooks)

  function handleActionPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [looks.actionHit, looks.actionPressed, style]
    }

    return [looks.actionHit, style]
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
  const looks = useLooks(describeLooks)

  function handleTriggerPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={handleTriggerPress}
      style={[looks.trigger, style]}
    >
      {children}
    </Pressable>
  )
}

const attachmentBorderWidth = 1
const triggerLayer = 1
const actionLayer = 2

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.actionGap,
      borderWidth: attachmentBorderWidth,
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickAttachmentBorder(
  phase: AttachmentStatus,
  looks: Looks,
): AttachmentBorderLook {
  switch (phase) {
    case 'idle':
      return looks.borderIdle

    case 'uploading':
      return looks.borderQuiet

    case 'processing':
      return looks.borderQuiet

    case 'error':
      return looks.borderError

    case 'done':
      return looks.borderQuiet
  }
}

function pickAttachmentDirection(
  orientation: AttachmentOrientation,
  looks: Looks,
): AttachmentDirectionLook {
  switch (orientation) {
    case 'horizontal':
      return looks.directionRow

    case 'vertical':
      return looks.directionColumn
  }
}

function pickAttachmentTextSize(
  size: AttachmentSize,
  looks: Looks,
): AttachmentTextSize {
  switch (size) {
    case 'md':
      return looks.textDefault

    case 'sm':
      return looks.textCompact

    case 'xs':
      return looks.textCompact
  }
}

function pickDescriptionColor(
  phase: AttachmentStatus,
  looks: Looks,
): DescriptionColor {
  switch (phase) {
    case 'idle':
      return looks.descriptionQuiet

    case 'uploading':
      return looks.descriptionQuiet

    case 'processing':
      return looks.descriptionQuiet

    case 'error':
      return looks.descriptionError

    case 'done':
      return looks.descriptionQuiet
  }
}

// A View does not pass the phase or the size down to its text.
const sharedAttachment = createContext<AttachmentShare>({
  phase: 'done',
  size: 'md',
})

prepareLooks(describeLooks)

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
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

type AttachmentPhase = 'idle' | 'uploading' | 'processing' | 'error' | 'done'

type AttachmentSize = 'default' | 'sm' | 'xs'

type AttachmentOrientation = 'horizontal' | 'vertical'

type AttachmentMediaVariant = 'icon' | 'image'

type AttachmentBorderLook =
  | (typeof looks)['borderIdle']
  | (typeof looks)['borderQuiet']
  | (typeof looks)['borderError']

type AttachmentDirectionLook =
  (typeof looks)['directionRow'] | (typeof looks)['directionColumn']

type AttachmentTextSize =
  (typeof looks)['textDefault'] | (typeof looks)['textCompact']

type DescriptionColor =
  (typeof looks)['descriptionQuiet'] | (typeof looks)['descriptionError']

interface AttachmentShare {
  phase: AttachmentPhase
  titleSize: AttachmentTextSize
}

interface AttachmentProps {
  children: ReactNode
  state?: AttachmentPhase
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
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface AttachmentTriggerProps {
  children: ReactNode
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function Attachment({
  children,
  state = 'done',
  size = 'default',
  orientation = 'horizontal',
  style,
  entrance = 'rise',
}: AttachmentProps) {
  const chosenBorder = pickAttachmentBorder(state)
  const chosenDirection = pickAttachmentDirection(orientation)
  const chosenTitleSize = pickAttachmentTextSize(size)
  const attachmentLook = [looks.plate, chosenDirection, chosenBorder, style]

  return (
    <Entrance preset={entrance}>
      <sharedAttachment.Provider
        value={{ phase: state, titleSize: chosenTitleSize }}
      >
        <View style={attachmentLook}>{children}</View>
      </sharedAttachment.Provider>
    </Entrance>
  )
}

export function AttachmentGroup({ children, style }: AttachmentGroupProps) {
  return (
    <ScrollView
      contentContainerStyle={looks.groupContent}
      horizontal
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
  return <View style={[looks.content, style]}>{children}</View>
}

export function AttachmentTitle({ children, style }: AttachmentTitleProps) {
  const attachmentShare = useContext(sharedAttachment)
  const titleLook = [looks.title, attachmentShare.titleSize, style]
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
  const attachmentShare = useContext(sharedAttachment)
  const chosenColor = pickDescriptionColor(attachmentShare.phase)
  const descriptionLook = [looks.description, chosenColor, style]
  const descriptionLineCount = 1

  return (
    <Text numberOfLines={descriptionLineCount} style={descriptionLook}>
      {children}
    </Text>
  )
}

export function AttachmentActions({ children, style }: AttachmentActionsProps) {
  return <View style={[looks.actions, style]}>{children}</View>
}

export function AttachmentAction({
  children,
  onPress,
  style,
}: AttachmentActionProps) {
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
  onPress,
  style,
}: AttachmentTriggerProps) {
  function handleTriggerPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  return (
    <Pressable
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

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    gap: theme.actionGap,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    paddingVertical: theme.actionGap,
    borderWidth: attachmentBorderWidth,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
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
    borderColor: theme.border,
  },
  borderQuiet: {
    borderStyle: 'solid',
    borderColor: theme.border,
  },
  borderError: {
    borderStyle: 'solid',
    borderColor: theme.destructive,
  },
  textDefault: {
    fontSize: theme.bodySize,
  },
  textCompact: {
    fontSize: theme.labelSize,
  },
  group: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexGrow: 0,
  },
  groupContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  media: {
    width: theme.controlHeightLarge,
    height: theme.controlHeightLarge,
    overflow: 'hidden',
    borderRadius: theme.radiusMedium,
  },
  mediaIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.secondary,
  },
  mediaImage: {
    backgroundColor: theme.transparent,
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
    gap: theme.captionGap,
  },
  title: {
    color: theme.foreground,
    fontWeight: '500',
  },
  description: {
    fontSize: theme.labelSize,
  },
  descriptionQuiet: {
    color: theme.mutedForeground,
  },
  descriptionError: {
    color: theme.destructive,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: theme.actionGap,
    zIndex: actionLayer,
  },
  actionHit: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: theme.controlHeightSmall,
    minHeight: theme.controlHeightSmall,
    borderRadius: theme.radiusMedium,
  },
  actionPressed: {
    backgroundColor: theme.secondary,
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

function pickAttachmentBorder(phase: AttachmentPhase): AttachmentBorderLook {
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
): AttachmentDirectionLook {
  switch (orientation) {
    case 'horizontal':
      return looks.directionRow

    case 'vertical':
      return looks.directionColumn
  }
}

function pickAttachmentTextSize(size: AttachmentSize): AttachmentTextSize {
  switch (size) {
    case 'default':
      return looks.textDefault

    case 'sm':
      return looks.textCompact

    case 'xs':
      return looks.textCompact
  }
}

function pickDescriptionColor(phase: AttachmentPhase): DescriptionColor {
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

// A View does not pass the phase or the text size down to its text.
const sharedAttachment = createContext<AttachmentShare>({
  phase: 'done',
  titleSize: looks.textDefault,
})

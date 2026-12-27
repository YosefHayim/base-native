import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from './button'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'
import { TextField } from './text-field'

type MessageAlign = 'start' | 'end'

interface MessageAlignShare {
  align: MessageAlign
}

type MessageDirection = Looks['rowStart'] | Looks['rowEnd']

type MessageFooterAlign = Looks['footerStart'] | Looks['footerEnd']

interface MessagePlacement {
  direction: MessageDirection
  footer: MessageFooterAlign
}

interface StringChildProps {
  children: ReactNode
  look: StyleProp<TextStyle>
}

interface MessageGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageProps {
  children: ReactNode
  align?: MessageAlign
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface MessageAvatarProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

type MessageStatusName = 'sent' | 'read'

type ReceiptLook = Looks['receiptSent'] | Looks['receiptRead']

interface MessageStatusProps {
  status: MessageStatusName
  label: string
  style?: StyleProp<ViewStyle>
}

interface MessageReactionProps {
  label: string
  count: number
  style?: StyleProp<ViewStyle>
}

interface SentLine {
  id: string
  note: string
}

interface SentLineListProps {
  lines: readonly SentLine[]
}

type MessageComposerLayout = 'minimal' | 'textarea' | 'advanced'

interface MessageComposerControlsProps {
  layout: MessageComposerLayout
  fieldLabel: string
  placeholder: string
  typedNote: string
  onType: (typedNote: string) => void
  sendLabel: string
  secondaryLabel: string
  onSecondaryPress: () => void
  onSend: () => void
}

interface MessageComposerProps {
  layout: MessageComposerLayout
  fieldLabel: string
  placeholder: string
  sendLabel: string
  secondaryLabel: string
  onSecondaryPress?: () => void
  onSend?: (note: string) => void
  style?: StyleProp<ViewStyle>
}

function StringChild({ children, look }: StringChildProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={look}>{children}</Text>
  }

  return children
}

export function MessageGroup({ children, style }: MessageGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

export function Message({
  children,
  align = 'start',
  style,
  entrance,
}: MessageProps) {
  const looks = useLooks(describeLooks)
  const chosenPlacement = pickMessagePlacement(align, looks)
  const share = { align }
  const messageStyle = [looks.message, chosenPlacement.direction, style]

  return (
    <Entrance preset={entrance} style={looks.message}>
      <sharedMessageAlign.Provider value={share}>
        <View style={messageStyle}>{children}</View>
      </sharedMessageAlign.Provider>
    </Entrance>
  )
}

export function MessageAvatar({ children, style }: MessageAvatarProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.avatar, style]}>
      <StringChild look={looks.avatarMark}>{children}</StringChild>
    </View>
  )
}

export function MessageContent({ children, style }: MessageContentProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.column, style]}>{children}</View>
}

export function MessageHeader({ children, style }: MessageHeaderProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.mutedRow, style]}>
      <StringChild look={looks.mutedText}>{children}</StringChild>
    </View>
  )
}

export function MessageFooter({ children, style }: MessageFooterProps) {
  const looks = useLooks(describeLooks)
  const share = useContext(sharedMessageAlign)
  const chosenPlacement = pickMessagePlacement(share.align, looks)

  return (
    <View style={[looks.mutedRow, chosenPlacement.footer, style]}>
      <StringChild look={looks.mutedText}>{children}</StringChild>
    </View>
  )
}

export function MessageStatus({ status, label, style }: MessageStatusProps) {
  const looks = useLooks(describeLooks)
  const receiptLook = pickReceiptLook(status, looks)

  return <Text style={[receiptLook, style]}>{label}</Text>
}

export function MessageReaction({ label, count, style }: MessageReactionProps) {
  const looks = useLooks(describeLooks)
  const [shownCount, setShownCount] = useState(count)

  function handlePress() {
    const countStep = 1
    const nextCount = shownCount + countStep

    setShownCount(nextCount)
  }

  const shownCountLabel = String(shownCount)
  const pressLabel = `${label} ${shownCountLabel}`

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [looks.reaction, looks.reactionPressed, style]
    }

    return [looks.reaction, style]
  }

  return (
    <Pressable
      accessibilityLabel={pressLabel}
      accessibilityRole="button"
      onPress={handlePress}
      style={pickPressedLook}
    >
      <Text style={looks.reactionLabel}>{label}</Text>
      <Text style={looks.reactionCount}>{shownCountLabel}</Text>
    </Pressable>
  )
}

function SentLineList({ lines }: SentLineListProps) {
  const looks = useLooks(describeLooks)
  const isListEmpty = lines.length == 0

  if (isListEmpty) {
    return null
  }

  return (
    <View style={looks.sentList}>
      {lines.map(function showSentLine(line) {
        return (
          <Text key={line.id} style={looks.sentLine}>
            {line.note}
          </Text>
        )
      })}
    </View>
  )
}

function MessageComposerControls({
  layout,
  fieldLabel,
  placeholder,
  typedNote,
  onType,
  sendLabel,
  secondaryLabel,
  onSecondaryPress,
  onSend,
}: MessageComposerControlsProps): ReactElement {
  const looks = useLooks(describeLooks)
  const typedField = (
    <TextField
      label={fieldLabel}
      placeholder={placeholder}
      value={typedNote}
      onChangeText={onType}
    />
  )

  switch (layout) {
    case 'minimal':
      return (
        <View style={looks.oneLine}>
          <View style={looks.fieldGrow}>{typedField}</View>
          <Button label={sendLabel} onPress={onSend} />
        </View>
      )

    case 'textarea':
      return (
        <View style={looks.tallCard}>
          {typedField}

          <View style={looks.actionsEnd}>
            <Button label={sendLabel} onPress={onSend} />
          </View>
        </View>
      )

    case 'advanced':
      return (
        <View style={looks.tallCard}>
          {typedField}

          <View style={looks.actionsSpread}>
            <Button
              label={secondaryLabel}
              onPress={onSecondaryPress}
              variant="secondary"
            />
            <Button label={sendLabel} onPress={onSend} />
          </View>
        </View>
      )
  }
}

export function MessageComposer({
  layout,
  fieldLabel,
  placeholder,
  sendLabel,
  secondaryLabel,
  onSecondaryPress,
  onSend,
  style,
}: MessageComposerProps) {
  const looks = useLooks(describeLooks)
  const [typedNote, setTypedNote] = useState('')
  const [sentLines, setSentLines] = useState<readonly SentLine[]>([])
  const [nextLineId, setNextLineId] = useState(firstLineId)

  function handleType(nextNote: string) {
    setTypedNote(nextNote)
  }

  function handleSend() {
    const isLineEmpty = typedNote == ''

    if (isLineEmpty) {
      return
    }

    const lineIdStep = 1
    const followingLineId = nextLineId + lineIdStep

    const sentLine = {
      id: String(nextLineId),
      note: typedNote,
    }
    const nextLines = [...sentLines, sentLine]

    setSentLines(nextLines)
    setNextLineId(followingLineId)
    setTypedNote('')

    if (onSend != null) {
      onSend(typedNote)
    }
  }

  function handleSecondaryPress() {
    if (onSecondaryPress != null) {
      onSecondaryPress()
    }
  }

  return (
    <View style={[looks.composer, style]}>
      <SentLineList lines={sentLines} />

      <MessageComposerControls
        fieldLabel={fieldLabel}
        layout={layout}
        placeholder={placeholder}
        secondaryLabel={secondaryLabel}
        sendLabel={sendLabel}
        typedNote={typedNote}
        onSecondaryPress={handleSecondaryPress}
        onSend={handleSend}
        onType={handleType}
      />
    </View>
  )
}

const circleDivisor = 2
const fieldFlex = 1
const lineWidth = 1
const tallComposerMinHeight = 160

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    group: {
      flexDirection: 'column',
      alignSelf: 'stretch',
      width: '100%',
      gap: design.actionGap,
    },
    message: {
      alignItems: 'flex-start',
      width: '100%',
      minWidth: 0,
      gap: design.actionGap,
    },
    rowStart: {
      flexDirection: 'row',
    },
    rowEnd: {
      flexDirection: 'row-reverse',
    },
    avatar: {
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.controlHeight / circleDivisor,
      backgroundColor: design.secondary,
    },
    avatarMark: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    column: {
      flexDirection: 'column',
      flexShrink: 1,
      // A flex child ignores shrink unless minWidth is 0.
      minWidth: 0,
      gap: design.actionGap,
    },
    mutedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      maxWidth: '100%',
      minWidth: 0,
    },
    mutedText: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    footerStart: {
      justifyContent: 'flex-start',
    },
    footerEnd: {
      justifyContent: 'flex-end',
    },
    composer: {
      width: '100%',
      gap: design.actionGap,
    },
    sentList: {
      gap: design.captionGap,
    },
    sentLine: {
      color: design.foreground,
      fontSize: design.bodySize,
    },
    oneLine: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: design.actionGap,
      width: '100%',
    },
    fieldGrow: {
      flex: fieldFlex,
      minWidth: 0,
    },
    tallCard: {
      minHeight: tallComposerMinHeight,
      justifyContent: 'space-between',
      gap: design.actionGap,
      width: '100%',
      padding: design.dialogGap,
      borderWidth: lineWidth,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
    actionsEnd: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
    },
    actionsSpread: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    receiptSent: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    receiptRead: {
      color: design.primaryInk,
      fontSize: design.labelSize,
    },
    reaction: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      paddingHorizontal: design.buttonPaddingSmall,
      paddingVertical: design.captionGap,
      borderWidth: lineWidth,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    reactionPressed: {
      backgroundColor: design.secondaryPressed,
    },
    reactionLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    reactionCount: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickMessagePlacement(
  align: MessageAlign,
  looks: Looks,
): MessagePlacement {
  switch (align) {
    case 'start':
      return {
        direction: looks.rowStart,
        footer: looks.footerStart,
      }

    case 'end':
      return {
        direction: looks.rowEnd,
        footer: looks.footerEnd,
      }
  }
}

function pickReceiptLook(
  receipt: MessageStatusName,
  looks: Looks,
): ReceiptLook {
  switch (receipt) {
    case 'sent':
      return looks.receiptSent

    case 'read':
      return looks.receiptRead
  }
}

const messageAlignStart: MessageAlignShare = { align: 'start' }

const sharedMessageAlign = createContext<MessageAlignShare>(messageAlignStart)
const firstLineId = 0

prepareLooks(describeLooks)

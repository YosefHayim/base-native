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
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { TextField } from './text-field'
import { theme } from './theme'

type MessageAlign = 'start' | 'end'

interface MessageAlignShare {
  align: MessageAlign
}

const messageAlignStart: MessageAlignShare = { align: 'start' }

const sharedMessageAlign = createContext<MessageAlignShare>(messageAlignStart)

const circleDivisor = 2
const fieldFlex = 1
const firstLineId = 0
const lineWidth = 1
const tallComposerMinHeight = 160

const looks = StyleSheet.create({
  group: {
    flexDirection: 'column',
    alignSelf: 'stretch',
    width: '100%',
    gap: theme.actionGap,
  },
  message: {
    alignItems: 'flex-start',
    width: '100%',
    minWidth: 0,
    gap: theme.actionGap,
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
    width: theme.controlHeight,
    height: theme.controlHeight,
    borderRadius: theme.controlHeight / circleDivisor,
    backgroundColor: theme.secondary,
  },
  avatarMark: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  column: {
    flexDirection: 'column',
    flexShrink: 1,
    // A flex child ignores shrink unless minWidth is 0.
    minWidth: 0,
    gap: theme.actionGap,
  },
  mutedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
    minWidth: 0,
  },
  mutedText: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  footerStart: {
    justifyContent: 'flex-start',
  },
  footerEnd: {
    justifyContent: 'flex-end',
  },
  composer: {
    width: '100%',
    gap: theme.actionGap,
  },
  sentList: {
    gap: theme.captionGap,
  },
  sentLine: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  oneLine: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: theme.actionGap,
    width: '100%',
  },
  fieldGrow: {
    flex: fieldFlex,
    minWidth: 0,
  },
  tallCard: {
    minHeight: tallComposerMinHeight,
    justifyContent: 'space-between',
    gap: theme.actionGap,
    width: '100%',
    padding: theme.dialogGap,
    borderWidth: lineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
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
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  receiptRead: {
    color: theme.primary,
    fontSize: theme.labelSize,
  },
  reaction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.captionGap,
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.captionGap,
    borderWidth: lineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  reactionLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  reactionCount: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

type MessageDirection = (typeof looks)['rowStart'] | (typeof looks)['rowEnd']

type MessageFooterAlign =
  | (typeof looks)['footerStart']
  | (typeof looks)['footerEnd']

interface MessagePlacement {
  direction: MessageDirection
  footer: MessageFooterAlign
}

function pickMessagePlacement(align: MessageAlign): MessagePlacement {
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

interface StringChildProps {
  children: ReactNode
  look: StyleProp<TextStyle>
}

function StringChild({ children, look }: StringChildProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={look}>{children}</Text>
  }

  return children
}

interface MessageGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageGroup({ children, style }: MessageGroupProps) {
  return <View style={[looks.group, style]}>{children}</View>
}

interface MessageProps {
  children: ReactNode
  align?: MessageAlign
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Message({
  children,
  align = 'start',
  style,
  entrance = 'rise',
}: MessageProps) {
  const chosenPlacement = pickMessagePlacement(align)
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

interface MessageAvatarProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageAvatar({ children, style }: MessageAvatarProps) {
  return (
    <View style={[looks.avatar, style]}>
      <StringChild look={looks.avatarMark}>{children}</StringChild>
    </View>
  )
}

interface MessageContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageContent({ children, style }: MessageContentProps) {
  return <View style={[looks.column, style]}>{children}</View>
}

interface MessageHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageHeader({ children, style }: MessageHeaderProps) {
  return (
    <View style={[looks.mutedRow, style]}>
      <StringChild look={looks.mutedText}>{children}</StringChild>
    </View>
  )
}

interface MessageFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageFooter({ children, style }: MessageFooterProps) {
  const share = useContext(sharedMessageAlign)
  const chosenPlacement = pickMessagePlacement(share.align)

  return (
    <View style={[looks.mutedRow, chosenPlacement.footer, style]}>
      <StringChild look={looks.mutedText}>{children}</StringChild>
    </View>
  )
}

type MessageReceipt = 'sent' | 'read'

type ReceiptLook = (typeof looks)['receiptSent'] | (typeof looks)['receiptRead']

function pickReceiptLook(receipt: MessageReceipt): ReceiptLook {
  switch (receipt) {
    case 'sent':
      return looks.receiptSent

    case 'read':
      return looks.receiptRead
  }
}

interface MessageStatusProps {
  receipt: MessageReceipt
  label: string
}

export function MessageStatus({ receipt, label }: MessageStatusProps) {
  const receiptLook = pickReceiptLook(receipt)

  return <Text style={receiptLook}>{label}</Text>
}

interface MessageReactionProps {
  label: string
  count: number
}

export function MessageReaction({ label, count }: MessageReactionProps) {
  const [shownCount, setShownCount] = useState(count)

  function handlePress() {
    const countStep = 1
    const nextCount = shownCount + countStep

    setShownCount(nextCount)
  }

  const shownCountLabel = String(shownCount)
  const pressLabel = `${label} ${shownCountLabel}`

  return (
    <Pressable
      accessibilityLabel={pressLabel}
      accessibilityRole="button"
      onPress={handlePress}
      style={looks.reaction}
    >
      <Text style={looks.reactionLabel}>{label}</Text>
      <Text style={looks.reactionCount}>{shownCountLabel}</Text>
    </Pressable>
  )
}

interface SentLine {
  id: string
  note: string
}

function showSentLine(line: SentLine) {
  return (
    <Text key={line.id} style={looks.sentLine}>
      {line.note}
    </Text>
  )
}

interface SentLineListProps {
  lines: readonly SentLine[]
}

function SentLineList({ lines }: SentLineListProps) {
  const isListEmpty = lines.length == 0

  if (isListEmpty) {
    return null
  }

  return <View style={looks.sentList}>{lines.map(showSentLine)}</View>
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
  onSend: () => void
}

function MessageComposerControls({
  layout,
  fieldLabel,
  placeholder,
  typedNote,
  onType,
  sendLabel,
  secondaryLabel,
  onSend,
}: MessageComposerControlsProps): ReactElement {
  const typedField = (
    <TextField
      label={fieldLabel}
      placeholder={placeholder}
      typedText={typedNote}
      onType={onType}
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
            <Button label={secondaryLabel} variant="secondary" />
            <Button label={sendLabel} onPress={onSend} />
          </View>
        </View>
      )
  }
}

interface MessageComposerProps {
  layout: MessageComposerLayout
  fieldLabel: string
  placeholder: string
  sendLabel: string
  secondaryLabel: string
  style?: StyleProp<ViewStyle>
}

export function MessageComposer({
  layout,
  fieldLabel,
  placeholder,
  sendLabel,
  secondaryLabel,
  style,
}: MessageComposerProps) {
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
        onSend={handleSend}
        onType={handleType}
      />
    </View>
  )
}

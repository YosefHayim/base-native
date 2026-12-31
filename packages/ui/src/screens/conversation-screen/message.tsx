import { memo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Bubble, BubbleContent } from '../../chat/bubble/bubble'
import { MessageStatus } from '../../chat/message/message'
import { ReactionCounts } from '../../chat/reaction-picker/counts'
import type { ReactionCount } from '../../chat/reaction-picker/rules'
import {
  englishReactionWords,
  listUsualReactions,
} from '../../chat/reaction-picker/words'
import { SwipeReply } from '../../chat/swipe-reply/swipe-reply'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { useWords } from '../../hooks/use-words'
import { Icon, type IconName } from '../../icons/icon/icon'
import { WarningIcon } from '../../icons/single/warning-glyph'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Avatar, AvatarImage } from '../../people/avatar/avatar'
import { Text } from '../../words-and-labels/text/text'
import {
  type ConversationMessage,
  type MessageLine,
  readMessageWords,
} from '../conversation-lines'
import type { ConversationWords } from './words'

export interface MessageActions {
  onChoose: (messageId: string) => void
  onAnswer: (message: ConversationMessage) => void
  onGoTo: (messageId: string) => void
  onCopy: (message: ConversationMessage) => void
  onReact: (messageId: string, emoji: string) => void
  onResend: (messageId: string) => void
  // Whether the app does these three.
  canCopy: boolean
  canReact: boolean
  canResend: boolean
}

// Something of your own that can be done with a pressed message.
export interface MessageTool {
  id: string
  label: string
  icon: IconName
  onPress: () => void
}

interface ConversationMessageRowProps {
  line: MessageLine
  // The message this one answers, once it is loaded.
  answered: ConversationMessage | undefined
  // The other person, or nothing in a group.
  personName: string
  isGroup: boolean
  // Pressed, so what can be done with it stands below.
  isChosen: boolean
  moreTools: readonly MessageTool[] | undefined
  // Somebody was just brought here from an answer.
  isPointedAt: boolean
  entrance: EntrancePreset | undefined
  words: ConversationWords
  actions: MessageActions
}

export const ConversationMessageRow = memo(function ConversationMessageRow({
  line,
  answered,
  personName,
  isGroup,
  isChosen,
  moreTools = [],
  isPointedAt,
  entrance,
  words,
  actions,
}: ConversationMessageRowProps) {
  const styles = useStyles(createStyles)
  const { message, isFirstOfAuthor, isLastOfAuthor, isStatusShown } = line
  const isMine = message.mine == true
  const authorName = readAuthorName(message, personName, words)
  // A photo by itself. Its time then stands for the words, to be pressed.
  const isWordless = message.text == '' && message.attachment != null

  const hasSomethingAbove = answered != null || message.attachment != null

  let align: 'start' | 'end' = 'start'
  let variant: 'primary' | 'secondary' = 'secondary'

  if (isMine) {
    align = 'end'
    variant = 'primary'
  }

  function react(emoji: string) {
    actions.onReact(message.id, emoji)
  }

  return (
    <View style={[styles.row, isFirstOfAuthor && styles.rowOfNewAuthor]}>
      {isGroup && isMine == false && (
        <View aria-hidden={true} style={styles.facePlace}>
          {isLastOfAuthor && (
            <Avatar
              blinks={false}
              entrance="none"
              name={authorName}
              person={message.person}
              size="md"
            >
              {message.authorPhoto != null && (
                <AvatarImage src={message.authorPhoto} />
              )}
            </Avatar>
          )}
        </View>
      )}

      <View style={styles.column}>
        {isGroup && isMine == false && isFirstOfAuthor && (
          <Text style={styles.author}>{authorName}</Text>
        )}

        {/* A press on the message offers Answer too, for a mouse and a keyboard. */}
        <SwipeReply
          align={align}
          label={words.answer}
          showButton={false}
          onReply={function answer() {
            actions.onAnswer(message)
          }}
        >
          <Bubble
            align={align}
            entrance={entrance}
            style={styles.bubble}
            variant={variant}
          >
            <BubbleContent
              style={[
                styles.plate,
                isMine && isLastOfAuthor && styles.plateLastMine,
                isMine == false && isLastOfAuthor && styles.plateLastTheirs,
                isWordless && styles.plateWordless,
                isPointedAt && styles.platePointedAt,
                message.status == 'sending' && styles.plateSending,
              ]}
            >
              {answered != null && (
                <AnsweredQuote
                  isMine={isMine}
                  message={answered}
                  name={readAuthorName(answered, personName, words)}
                  words={words}
                  onGoTo={actions.onGoTo}
                />
              )}

              {message.attachment != null && (
                <View style={isWordless == false && styles.attachment}>
                  {message.attachment}
                </View>
              )}

              <Pressable
                accessibilityLabel={`${authorName}, ${message.time}: ${readMessageWords(message)}`}
                accessibilityRole="button"
                aria-expanded={isChosen}
                hitSlop={6}
                style={[
                  styles.textPlace,
                  isWordless && styles.timePlace,
                  isWordless && isMine && styles.timePlaceMine,
                  isWordless == false && isMine && styles.ringMine,
                  hasSomethingAbove && styles.textBelow,
                  isMine && isLastOfAuthor && styles.plateLastMine,
                  isMine == false && isLastOfAuthor && styles.plateLastTheirs,
                ]}
                onLongPress={function chooseMessage() {
                  actions.onChoose(message.id)
                }}
                onPress={function chooseMessage() {
                  actions.onChoose(message.id)
                }}
              >
                {isWordless && (
                  <Text style={styles.timeInside}>{message.time}</Text>
                )}
                {isWordless == false && (
                  <Text style={[styles.text, isMine && styles.textMine]}>
                    {message.text}
                  </Text>
                )}
              </Pressable>
            </BubbleContent>
          </Bubble>
        </SwipeReply>

        <MessageReactions
          align={align}
          disabled={actions.canReact == false}
          reactions={message.reactions ?? NO_REACTIONS}
          onReact={react}
        />

        {isChosen && actions.canReact && (
          <ReactionChoices
            isMine={isMine}
            reactions={message.reactions ?? NO_REACTIONS}
            onReact={react}
          />
        )}

        {isChosen && (
          <View style={[styles.tools, isMine && styles.toolsMine]}>
            <Text style={styles.time}>{message.time}</Text>
            <ToolButton
              icon="undo"
              label={words.answer}
              onPress={function answer() {
                actions.onAnswer(message)
              }}
            />
            {actions.canCopy && (
              <ToolButton
                icon="copy"
                label={words.copy}
                onPress={function copy() {
                  actions.onCopy(message)
                }}
              />
            )}
            {moreTools.map(function showTool({ id, icon, label, onPress }) {
              return (
                <ToolButton
                  key={id}
                  icon={icon}
                  label={label}
                  onPress={onPress}
                />
              )
            })}
          </View>
        )}

        {isStatusShown && isChosen == false && (
          <StatusLine message={message} words={words} actions={actions} />
        )}
      </View>
    </View>
  )
})

interface MessageReactionsProps {
  reactions: readonly ReactionCount[]
  align: 'start' | 'end'
  disabled: boolean
  onReact: (emoji: string) => void
}

function MessageReactions({
  reactions,
  align,
  disabled,
  onReact,
}: MessageReactionsProps) {
  const reactionWords = useWords('reactionPicker', englishReactionWords)
  const [firstReactions] = useState(reactions)

  // One that comes while you look at the message lands on it.
  const landed = reactions.findLast(function isNew({ emoji }) {
    return firstReactions.every(function isOther(first) {
      return first.emoji != emoji
    })
  })

  return (
    <ReactionCounts
      align={align}
      counts={reactions}
      disabled={disabled}
      flyingEmoji={null}
      landedEmoji={landed?.emoji ?? null}
      landingPlace={NO_PLACE}
      mineLabel={reactionWords.yours}
      onPress={onReact}
    />
  )
}

interface ReactionChoicesProps {
  reactions: readonly ReactionCount[]
  isMine: boolean
  onReact: (emoji: string) => void
}

function ReactionChoices({ reactions, isMine, onReact }: ReactionChoicesProps) {
  const styles = useStyles(createStyles)
  const reactionWords = useWords('reactionPicker', englishReactionWords)

  return (
    <Entrance
      preset="fade"
      style={[styles.choices, isMine && styles.toolsMine]}
    >
      {listUsualReactions(reactionWords).map(function showChoice({
        emoji,
        label,
      }) {
        const isGiven = reactions.some(function isGivenByYou(reaction) {
          return reaction.emoji == emoji && reaction.mine == true
        })

        return (
          <Pressable
            key={emoji}
            accessibilityLabel={`${reactionWords.react}: ${label}`}
            accessibilityRole="button"
            aria-pressed={isGiven}
            style={[styles.choice, isGiven && styles.choiceGiven]}
            onPress={function choose() {
              onReact(emoji)
            }}
          >
            <Text style={styles.choiceSign}>{emoji}</Text>
          </Pressable>
        )
      })}
    </Entrance>
  )
}

interface ToolButtonProps {
  icon: IconName
  label: string
  onPress: () => void
}

function ToolButton({ icon, label, onPress }: ToolButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.tool}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={16} name={icon} width={16} />
      <Text style={styles.toolLabel}>{label}</Text>
    </Pressable>
  )
}

interface AnsweredQuoteProps {
  message: ConversationMessage
  name: string
  isMine: boolean
  words: ConversationWords
  onGoTo: (messageId: string) => void
}

function AnsweredQuote({
  message,
  name,
  isMine,
  words,
  onGoTo,
}: AnsweredQuoteProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityHint={words.goToAnswered}
      accessibilityLabel={`${name}: ${readMessageWords(message)}`}
      accessibilityRole="button"
      style={[styles.quote, isMine && styles.ringMine]}
      onPress={function goToAnswered() {
        onGoTo(message.id)
      }}
    >
      <View style={[styles.quoteLine, isMine && styles.quoteLineMine]} />
      <View style={styles.quoteWords}>
        <Text
          numberOfLines={1}
          style={[styles.quoteName, isMine && styles.textMine]}
        >
          {name}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.quoteText, isMine && styles.quoteTextMine]}
        >
          {readMessageWords(message)}
        </Text>
      </View>
    </Pressable>
  )
}

interface StatusLineProps {
  message: ConversationMessage
  words: ConversationWords
  actions: MessageActions
}

function StatusLine({ message, words, actions }: StatusLineProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  if (message.status == 'failed') {
    return (
      <Pressable
        accessibilityLabel={`${words.notSent}. ${words.resend}`}
        accessibilityRole="button"
        disabled={actions.canResend == false}
        style={styles.failed}
        onPress={function resend() {
          actions.onResend(message.id)
        }}
      >
        <WarningIcon color={design.destructiveInk} height={16} width={16} />
        <Text style={styles.failedWords}>{words.notSent}</Text>
        {actions.canResend && (
          <Text style={[styles.failedWords, styles.resend]}>
            {words.resend}
          </Text>
        )}
      </Pressable>
    )
  }

  if (message.status == 'read') {
    return (
      <MessageStatus label={words.read} status="read" style={styles.status} />
    )
  }

  if (message.status == 'sending') {
    return (
      <MessageStatus
        label={words.sending}
        status="sent"
        style={styles.status}
      />
    )
  }

  return (
    <MessageStatus label={words.sent} status="sent" style={styles.status} />
  )
}

export function readAuthorName(
  message: ConversationMessage,
  personName: string,
  words: ConversationWords,
) {
  if (message.mine) {
    return words.you
  }

  return message.author ?? personName
}

const NO_REACTIONS: readonly ReactionCount[] = []
// Nothing flies here, so nothing has to be measured.
const NO_PLACE = { current: null }
const TAIL_CORNER = 6
const BUBBLE_CORNER = 20

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 8,
      paddingTop: 3,
      paddingHorizontal: 16,
    },
    rowOfNewAuthor: {
      paddingTop: 12,
    },
    facePlace: {
      width: design.controlHeightSmall,
    },
    column: {
      flex: 1,
      minWidth: 0,
    },
    author: {
      paddingBottom: 4,
      paddingStart: 14,
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    bubble: {
      maxWidth: '82%',
    },
    plate: {
      padding: 0,
      borderRadius: BUBBLE_CORNER,
      borderCurve: 'continuous',
    },
    attachment: {
      padding: 4,
      paddingBottom: 0,
    },
    textPlace: {
      minHeight: TOUCH_SIDE,
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 14,
      ...drawInsideRing(BUBBLE_CORNER),
    },
    textBelow: {
      borderTopStartRadius: TAIL_CORNER,
      borderTopEndRadius: TAIL_CORNER,
    },
    timePlace: {
      minHeight: 32,
      paddingVertical: 6,
      paddingHorizontal: 6,
      ...drawInsideRing(design.radiusMedium, 2),
    },
    timePlaceMine: {
      alignItems: 'flex-end',
    },
    timeInside: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    // The last one of a person points to who said it.
    plateLastMine: {
      borderBottomEndRadius: TAIL_CORNER,
    },
    plateLastTheirs: {
      borderBottomStartRadius: TAIL_CORNER,
    },
    // A photo is its own plate.
    plateWordless: {
      overflow: 'visible',
      borderRadius: 0,
      backgroundColor: design.transparent,
    },
    // The gap keeps the ring apart from a plate of the same colour.
    platePointedAt: {
      outlineWidth: 2,
      outlineOffset: 2,
      outlineStyle: 'solid',
      outlineColor: design.primary,
    },
    plateSending: {
      opacity: 0.6,
    },
    text: {
      color: design.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
    textMine: {
      color: design.primaryForeground,
    },
    quote: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      minHeight: TOUCH_SIDE,
      marginTop: 10,
      marginHorizontal: 14,
      borderRadius: TAIL_CORNER,
    },
    // The usual ring is dark, and the own message can be dark too.
    ringMine: {
      outlineColor: design.primaryForeground,
    },
    quoteLine: {
      width: 3,
      alignSelf: 'stretch',
      borderRadius: 2,
      backgroundColor: design.primary,
    },
    quoteLineMine: {
      backgroundColor: design.primaryForeground,
    },
    quoteWords: {
      flexShrink: 1,
      minWidth: 0,
    },
    quoteName: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
    },
    quoteText: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    quoteTextMine: {
      color: design.primaryForeground,
      opacity: 0.75,
    },
    tools: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 4,
      paddingStart: 14,
    },
    toolsMine: {
      justifyContent: 'flex-end',
      paddingStart: 0,
    },
    choices: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingTop: 4,
      paddingStart: 4,
    },
    choice: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    choiceGiven: {
      backgroundColor: design.accent,
    },
    choiceSign: {
      fontSize: 24,
      lineHeight: 32,
    },
    time: {
      marginEnd: 6,
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    tool: {
      minWidth: TOUCH_SIDE,
      height: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 8,
    },
    toolLabel: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 18,
    },
    status: {
      alignSelf: 'flex-end',
      paddingTop: 5,
      paddingEnd: 4,
      fontSize: 13,
      lineHeight: 18,
    },
    failed: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-end',
      gap: 6,
      paddingEnd: 4,
    },
    failedWords: {
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 19,
    },
    resend: {
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
  })

  return styles
}

prepareStyles(createStyles)

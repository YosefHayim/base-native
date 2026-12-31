import { useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  ActivityIndicator,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import { Icon } from '../../icons/icon/icon'
import { CheckIcon } from '../../icons/single/check-glyph'
import { EllipsisIcon } from '../../icons/single/ellipsis-glyph'
import { Entrance } from '../../motion/entrance/entrance'
import { Avatar, AvatarImage } from '../../people/avatar/avatar'
import { Text } from '../../words-and-labels/text/text'
import { type InboxAction, InboxSwipe } from '../inbox-screen/swipe'
import {
  type AppNotification,
  findAnswer,
  type NotificationAction,
  waitsForAnswer,
  writeNotificationTime,
} from '../notifications-rules'
import type { NotificationsWords } from './words'

export type AnswerNotification = (
  notificationId: string,
  actionId: string,
) => ScreenAnswer | Promise<ScreenAnswer>

interface NotificationRowProps {
  notification: AppNotification
  // The day, for a row that doesn't stand under it.
  dayWords: string | null
  locale: string | undefined
  words: NotificationsWords
  open: boolean
  offline: boolean
  onOpenChange: (notificationId: string, open: boolean) => void
  onPress: (notificationId: string) => void
  onReadChange?: ((ids: readonly string[], read: boolean) => void) | undefined
  onAnswer?: AnswerNotification | undefined
  onRemove?: ((notification: AppNotification) => void) | undefined
}

export function NotificationRow({
  notification,
  dayWords,
  locale,
  words,
  open,
  offline,
  onOpenChange,
  onPress,
  onReadChange,
  onAnswer,
  onRemove,
}: NotificationRowProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const [isReached, setIsReached] = useState(false)
  const wasPulled = useRef(false)

  const { id, title, line, read: isRead } = notification
  const time = writeNotificationTime(notification.at, locale)
  const spokenParts = [title, line, dayWords, time]
  let shownTime = time

  if (dayWords != null) {
    shownTime = `${dayWords}, ${time}`
  }

  if (isRead == false) {
    spokenParts.unshift(words.unread)
  }

  let readAction: InboxAction | undefined
  const endActions: InboxAction[] = []

  if (onReadChange != null) {
    readAction = {
      label: words.markUnread,
      icon: 'dot',
      onPress: function markUnread() {
        onReadChange([id], false)
      },
    }
  }

  if (onReadChange != null && isRead == false) {
    readAction = {
      label: words.markRead,
      icon: 'check',
      onPress: function markRead() {
        onReadChange([id], true)
      },
    }
  }

  if (onRemove != null) {
    endActions.push({
      label: words.remove,
      icon: 'close',
      takesRowAway: true,
      onPress: function remove() {
        onRemove(notification)
      },
    })
  }

  const swipeActions = [...endActions]

  if (readAction != null) {
    swipeActions.unshift(readAction)
  }

  const hasMoreButton = IS_WEB && swipeActions.length > 0
  const showsMore = isReached || open
  // A mouse has no way to pull the row forward, so there both stand at the end.
  let shownEndActions = endActions

  if (IS_WEB) {
    shownEndActions = swipeActions
  }

  function actByName({ nativeEvent }: AccessibilityActionEvent) {
    const chosenAction = swipeActions.find(function isChosen({ label }) {
      return label == nativeEvent.actionName
    })

    chosenAction?.onPress()
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [styles.row, pressed && styles.pressed]
  }

  return (
    <InboxSwipe
      endActions={shownEndActions}
      open={open}
      startAction={readAction}
      onOpenChange={function changeOpen(nextOpen) {
        onOpenChange(id, nextOpen)
      }}
      onPulledChange={function rememberPull(pulled) {
        wasPulled.current = pulled
      }}
    >
      <View
        onPointerEnter={function showMore() {
          setIsReached(true)
        }}
        onPointerLeave={function hideMore() {
          setIsReached(false)
        }}
      >
        <Pressable
          accessibilityActions={swipeActions.map(function nameAction(action) {
            return { name: action.label, label: action.label }
          })}
          accessibilityLabel={spokenParts.filter(Boolean).join(', ')}
          accessibilityRole="button"
          style={pickRowLook}
          onAccessibilityAction={actByName}
          onPress={function openNotification() {
            if (wasPulled.current) {
              wasPulled.current = false
              return
            }

            if (open) {
              onOpenChange(id, false)
              return
            }

            onPress(id)
          }}
        >
          <View style={styles.dotRoom}>
            {isRead == false && <View style={styles.dot} />}
          </View>

          <NotificationSign notification={notification} />

          <View style={styles.words}>
            <Text style={[styles.title, isRead == false && styles.titleUnread]}>
              {title}
            </Text>
            {line != null && (
              <Text numberOfLines={2} style={styles.line}>
                {line}
              </Text>
            )}
            <Text style={styles.time}>{shownTime}</Text>
          </View>
        </Pressable>

        <NotificationAnswer
          notification={notification}
          offline={offline}
          words={words}
          onAnswer={onAnswer}
        />

        <View style={styles.edge} />

        {hasMoreButton && (
          <Pressable
            accessibilityLabel={words.more.replace('{title}', title)}
            accessibilityRole="button"
            aria-expanded={open}
            style={[styles.more, showsMore && styles.moreShown]}
            onBlur={function leaveMore() {
              setIsReached(false)
            }}
            onFocus={function reachMore() {
              setIsReached(true)
            }}
            onPress={function toggleButtons() {
              onOpenChange(id, open == false)
            }}
          >
            <EllipsisIcon color={design.foreground} height={20} width={20} />
          </Pressable>
        )}
      </View>
    </InboxSwipe>
  )
}

interface NotificationSignProps {
  notification: AppNotification
}

function NotificationSign({ notification }: NotificationSignProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { person, icon = 'bell' } = notification

  if (person == null) {
    return (
      <View style={styles.iconPlate}>
        <Icon
          color={design.secondaryForeground}
          height={20}
          name={icon}
          width={20}
        />
      </View>
    )
  }

  return (
    <View aria-hidden={true} style={styles.face}>
      <Avatar
        blinks={false}
        entrance="none"
        name={person.name}
        size="lg"
        style={styles.avatar}
      >
        {person.photo != null && <AvatarImage src={person.photo} />}
      </Avatar>
    </View>
  )
}

interface NotificationAnswerProps {
  notification: AppNotification
  offline: boolean
  words: NotificationsWords
  onAnswer: AnswerNotification | undefined
}

// The buttons, and afterwards in the same place what was answered.
function NotificationAnswer({
  notification,
  offline,
  words,
  onAnswer,
}: NotificationAnswerProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const vibrate = useVibration()
  const { send, isSending, problem } = useScreenSend(words.answerFailed)
  const [pressedId, setPressedId] = useState<string | null>(null)
  const { actions = [] } = notification
  const answer = findAnswer(notification)

  if (answer != null) {
    return (
      <Entrance preset="fade" style={styles.answered}>
        <CheckIcon
          color={design.foreground}
          height={16}
          strokeWidth={2.2}
          width={16}
        />
        <Text accessibilityLiveRegion="polite" style={styles.answeredWords}>
          {answer.answered}
        </Text>
      </Entrance>
    )
  }

  if (waitsForAnswer(notification) == false || onAnswer == null) {
    return null
  }

  function choose(actionId: string) {
    setPressedId(actionId)
    send(async function giveToApp() {
      const foundProblem = await onAnswer?.(notification.id, actionId)

      if (foundProblem == null) {
        vibrate('success')
      }

      return foundProblem
    })
  }

  return (
    <View style={styles.answer}>
      <View style={styles.answerButtons}>
        {actions.map(function showAction(action) {
          return (
            <AnswerButton
              action={action}
              disabled={offline || isSending}
              isMain={action == actions[0]}
              isWaiting={isSending && action.id == pressedId}
              key={action.id}
              onChoose={choose}
            />
          )
        })}
      </View>

      {problem != null && (
        <Text role="alert" style={styles.problem}>
          {problem.message}
        </Text>
      )}
    </View>
  )
}

interface AnswerButtonProps {
  action: NotificationAction
  isMain: boolean
  isWaiting: boolean
  disabled: boolean
  onChoose: (actionId: string) => void
}

function AnswerButton({
  action,
  isMain,
  isWaiting,
  disabled,
  onChoose,
}: AnswerButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  let ink = design.secondaryForeground

  if (isMain) {
    ink = design.primaryForeground
  }

  function pickTouchLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.answerTouch,
      pressed && styles.answerPressed,
      disabled && isWaiting == false && styles.answerClosed,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={action.label}
      accessibilityRole="button"
      aria-busy={isWaiting}
      aria-disabled={disabled}
      disabled={disabled}
      style={pickTouchLook}
      onPress={function choose() {
        onChoose(action.id)
      }}
    >
      <View style={[styles.answerPlate, isMain && styles.answerPlateMain]}>
        <Text
          style={[
            styles.answerLabel,
            { color: ink },
            isWaiting && styles.answerLabelHidden,
          ]}
        >
          {action.label}
        </Text>
        {isWaiting && (
          <View style={styles.answerWaiting}>
            <ActivityIndicator color={ink} size="small" />
          </View>
        )}
      </View>
    </Pressable>
  )
}

export const NOTIFICATION_SIDE_GAP = 24
export const NOTIFICATION_SIGN_SIDE = 44

const IS_WEB = Platform.OS == 'web'
const GAP_AFTER_SIGN = 14
const WORDS_START =
  NOTIFICATION_SIDE_GAP + NOTIFICATION_SIGN_SIDE + GAP_AFTER_SIGN

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      paddingTop: 14,
      paddingBottom: 13,
      paddingEnd: NOTIFICATION_SIDE_GAP,
      ...drawInsideRing(design.radiusPanel),
    },
    pressed: {
      backgroundColor: design.accent,
    },
    // In the edge of the phone, so words never move when something is read.
    dotRoom: {
      width: NOTIFICATION_SIDE_GAP,
      height: NOTIFICATION_SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: design.primaryInk,
    },
    face: {
      width: NOTIFICATION_SIGN_SIDE,
      height: NOTIFICATION_SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatar: {
      transform: [
        { scale: NOTIFICATION_SIGN_SIDE / design.controlHeightLarge },
      ],
    },
    iconPlate: {
      width: NOTIFICATION_SIGN_SIDE,
      height: NOTIFICATION_SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: NOTIFICATION_SIGN_SIDE / 2,
      backgroundColor: design.secondary,
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 2,
      marginStart: GAP_AFTER_SIGN,
      // Room for the three dots.
      paddingEnd: 20,
    },
    title: {
      color: design.foreground,
      fontSize: 16,
      lineHeight: 21,
    },
    titleUnread: {
      fontWeight: '600',
    },
    line: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 20,
    },
    time: {
      paddingTop: 2,
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    edge: {
      height: StyleSheet.hairlineWidth,
      marginStart: WORDS_START,
      backgroundColor: design.border,
    },
    more: {
      position: 'absolute',
      top: 3,
      end: NOTIFICATION_SIDE_GAP - 14,
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      opacity: 0,
      pointerEvents: 'none',
    },
    moreShown: {
      opacity: 1,
      pointerEvents: 'auto',
    },
    answer: {
      gap: 4,
      paddingBottom: 12,
      paddingStart: WORDS_START,
      paddingEnd: NOTIFICATION_SIDE_GAP,
    },
    answerButtons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 8,
      marginTop: -6,
    },
    answerTouch: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      justifyContent: 'center',
    },
    answerPressed: {
      opacity: 0.7,
    },
    answerClosed: {
      opacity: design.disabledOpacity,
    },
    answerPlate: {
      minHeight: 36,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 6,
      paddingHorizontal: 18,
      borderRadius: 18,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    answerPlateMain: {
      backgroundColor: design.primary,
    },
    answerLabel: {
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    // The words keep their place while waiting, so the button never jumps.
    answerLabelHidden: {
      opacity: 0,
    },
    answerWaiting: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    answered: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: -6,
      paddingBottom: 12,
      paddingStart: WORDS_START,
      paddingEnd: NOTIFICATION_SIDE_GAP,
    },
    answeredWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 19,
    },
  })

  return styles
}

prepareStyles(createStyles)

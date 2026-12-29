import {
  type ComponentRef,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { useIsRightToLeft } from '../motion/moving-marker'
import { readJoinedLook, sharedButtonJoint } from './button-joint'
import { ButtonLiquid, LockSign } from './button-liquid'
import type { ButtonTouch } from './button-liquid-body'
import {
  type ButtonMoment,
  type ButtonNudge,
  type ButtonNudgeKind,
  type ButtonSplit,
  readFlatDepth,
} from './button-liquid-pose'
import { ButtonNote } from './button-note'
import {
  type ButtonStatus,
  ButtonStatusFace,
  readStatusWords,
  useShownStatus,
} from './button-status'
import { readButtonTouch } from './button-touch'
import { ButtonUnreadCount } from './button-unread-count'
import { pressedButton } from './pressed-button'
import {
  type DescribeUnread,
  englishUnreadCountWords,
  readUnreadLabel,
} from './unread-count-words'
import { useButtonQuestion } from './use-button-question'

export type { ButtonStatus } from './button-status'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    button: ButtonWords
  }
}

interface ButtonWords extends Pick<SharedWords, 'loading' | 'tryAgain'> {
  finished: string
  failed: string
  yes: string
  no: string
}

const englishWords = {
  // Seen for a moment on a button that has the room for it, and heard.
  finished: 'Done',
  // Only heard, with a screen reader.
  failed: 'Failed',
  // The two answers to `confirm`.
  yes: 'Yes',
  no: 'No',
}

// Words for this one question. Without them it is answered with yes or no.
export interface ButtonQuestion {
  question: string
  yes?: string
  no?: string
}

export type ButtonVariant =
  'primary' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'

export type ButtonSize =
  'md' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg'

interface ButtonProps {
  label: string
  // Before the label. An icon size shows only the icon, and the label is said.
  icon?: ReactNode
  onPress?: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  status?: ButtonStatus
  onStatusChange?: (nextStatus: ButtonStatus) => void
  loadingLabel?: string
  doneLabel?: string
  failedLabel?: string
  // Beside the failed button, which then stays failed until the next try.
  failedReason?: string
  // Asked before `onPress`. The button comes apart into the two answers.
  confirm?: string | ButtonQuestion
  // Shown when somebody presses the disabled button.
  disabledReason?: string
  count?: number | null
  hasDot?: boolean
  describeUnread?: DescribeUnread
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ButtonFaceProps {
  pressed: boolean
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled: isDisabled = false,
  icon,
  status,
  onStatusChange,
  loadingLabel,
  doneLabel,
  failedLabel,
  failedReason,
  confirm,
  disabledReason,
  count,
  hasDot,
  describeUnread,
  style,
  entrance,
}: ButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const chosenSize = pickButtonSize(size, looks)
  const chosenLook = pickButtonLook(variant, looks)
  const joint = useContext(sharedButtonJoint)
  const isMotionReduced = useReducedMotion()
  const selectionMotion = useSelectionMotion()
  const isRightToLeft = useIsRightToLeft()
  const buttonNode = useRef<ComponentRef<typeof View>>(null)
  const [split, setSplit] = useState<ButtonSplit | null>(null)
  const [touch, setTouch] = useState<ButtonTouch | null>(null)
  const [nudge, setNudge] = useState(NO_NUDGE)
  const [isBodyAtRest, setIsBodyAtRest] = useState(true)
  // Counts the refused presses, so that each one shows the reason in full.
  const [refusals, setRefusals] = useState(0)

  if (isDisabled == false && refusals > 0) {
    setRefusals(0)
  }

  const shownStatus = useShownStatus(status ?? 'idle', {
    onStatusChange,
    staysFailed: failedReason != null,
  })
  const words = useWords('button', englishWords, {
    loading: loadingLabel,
    finished: doneLabel,
    failed: failedLabel,
  })
  const unreadWords = useWords('unreadCount', englishUnreadCountWords, {
    unread: describeUnread,
  })
  const statusWords = {
    loadingLabel: words.loading,
    doneLabel: words.finished,
    failedLabel: words.failed,
  }

  // A failed button can be pressed again at once. A working or finished one
  // stays quiet, but keeps the keyboard's focus.
  const isBusy = shownStatus == 'loading'
  const isPressBlocked = isDisabled || isBusy || shownStatus == 'done'
  const isIconOnly = icon != null && ICON_SIZES.includes(size)
  const hasNoPlate = variant == 'ghost' || variant == 'link'
  const hasBarePlate = hasNoPlate || joint != null
  const hasColoredPlate = variant == 'primary' || variant == 'destructive'

  // The parts of a group share one outline, and a link has no body.
  const isLiquid =
    selectionMotion == 'liquid' &&
    isMotionReduced == false &&
    joint == null &&
    variant != 'link'
  const question = readQuestion(confirm)
  const isLocked = isDisabled && disabledReason != null
  const answerWords = {
    done: words.finished,
    failed: words.tryAgain,
    yes: question?.yes ?? words.yes,
    no: question?.no ?? words.no,
  }
  const { isAsking, safeAnswerNode, ask, takeBack, refuseDoublePress } =
    useButtonQuestion({
      buttonNode,
      subject: readSubject(),
      hasAnswers: split != null,
    })
  const moment = pickMoment({
    isDisabled,
    isIconOnly,
    status: shownStatus,
    isAsking,
  })
  const note = pickNote()

  useEffect(
    function hideRefusalAfterAMoment() {
      if (refusals == 0) {
        return
      }

      const refusalTimer = setTimeout(function hideRefusal() {
        setRefusals(0)
      }, REFUSAL_MILLISECONDS)

      return function keepRefusal() {
        clearTimeout(refusalTimer)
      }
    },
    [refusals],
  )

  // What would run after a yes. Null while the button can't run anything.
  function readSubject(): string | null {
    if (question == null || isPressBlocked) {
      return null
    }

    return [label, question.question, answerWords.yes, answerWords.no].join(
      '\n',
    )
  }

  function pickNote(): string | null {
    if (question != null && isAsking) {
      return question.question
    }

    if (isDisabled) {
      return pickRefusal()
    }

    if (shownStatus == 'failed') {
      return failedReason ?? null
    }

    return null
  }

  function pickNoteDepth(): number {
    if (isLiquid && moment == 'disabled' && hasNoPlate == false) {
      return readFlatDepth(chosenSize.height) / 2
    }

    return 0
  }

  function pickRefusal(): string | null {
    if (refusals > 0) {
      return disabledReason ?? null
    }

    return null
  }

  function pickAnnouncement(): string {
    const statusText = readStatusWords(shownStatus, statusWords)

    if (note == null) {
      return statusText
    }

    if (moment == 'failed') {
      return `${statusText}. ${note}`
    }

    return note
  }

  function nudgeBody(kind: ButtonNudgeKind) {
    setNudge(function pushAgain(lastNudge) {
      return { number: lastNudge.number + 1, kind }
    })
  }

  function refuse() {
    nudgeBody('refusal')
    setRefusals(refusals + 1)
  }

  // A press that nobody takes still belongs to what is behind the button.
  function refuseAndPassOn() {
    nudgeBody('refusal')

    return false
  }

  function handlePressIn(event: GestureResponderEvent) {
    if (isLiquid == false) {
      return
    }

    const frame = buttonNode.current?.getBoundingClientRect()

    setTouch(readButtonTouch({ event, frame, isRightToLeft }))
  }

  function keepAsItWas() {
    takeBack()

    if (Platform.OS == 'web') {
      buttonNode.current?.focus()
    }
  }

  // The question goes, and nothing behind it, such as a dialog, closes with it.
  function keepByEscape(event: KeyDownEvent) {
    if (isAsking == false || event.nativeEvent.key != 'Escape') {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    keepAsItWas()
  }

  // Null and false mean that nothing is unread now, and a mark may still shrink
  // away. A button without these props draws nothing extra.
  const canHaveUnread = count !== undefined || hasDot !== undefined

  function joinWithGroup(plateLooks: ViewStyle[]) {
    if (joint == null) {
      return plateLooks
    }

    const joinedLook = readJoinedLook(joint, design)
    // The group's outline takes one pixel above and one below. The focus ring is
    // drawn inward so a neighbour cannot hide it, and set here rather than in
    // `looks` so that a page-wide focus style on the web cannot push it out.
    // It lies on the plate there, so it has the color of the words.
    const joinedSize = {
      height: chosenSize.height - 2,
      outlineColor: chosenLook.label.color,
      outlineOffset: -3,
    }

    return [...plateLooks, joinedLook, joinedSize]
  }

  function readSpokenLabel() {
    if (isAsking) {
      return answerWords.yes
    }

    const unreadLabel = readUnreadLabel({
      label,
      count: count ?? null,
      hasDot: hasDot == true,
      describeUnread: unreadWords.unread,
    })
    const shownWords = readWordsInPlaceOfLabel()

    if (shownWords != null && label.includes(shownWords) == false) {
      return `${shownWords}, ${unreadLabel ?? label}`
    }

    if (unreadLabel == null && isIconOnly) {
      return label
    }

    return unreadLabel
  }

  // Voice control presses what it reads on the button, so these words have to
  // be in its name. Where only a sign is drawn, the label stays the name.
  function readWordsInPlaceOfLabel(): string | null {
    if (isLiquid == false || isIconOnly) {
      return null
    }

    if (moment == 'done') {
      return answerWords.done
    }

    if (moment == 'failed') {
      return answerWords.failed
    }

    return null
  }

  function readPlateColor(): string | null {
    if (hasNoPlate) {
      return null
    }

    return chosenLook.plate.backgroundColor
  }

  function handlePress(event: GestureResponderEvent) {
    if (isLocked) {
      refuse()
      return
    }

    if (isPressBlocked) {
      return
    }

    if (question != null && isAsking == false) {
      setSplit(null)
      ask()
      return
    }

    if (isAsking && refuseDoublePress()) {
      return
    }

    takeBack()

    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    // A toast that this press calls for comes out of this button.
    pressedButton.remember({
      node: event?.currentTarget,
      color: readPlateColor(),
      radius: design.radiusMedium,
      onDrop: function moveWithDrop(way) {
        if (isLiquid) {
          nudgeBody(`drop-${way}`)
        }
      },
    })

    onPress()
  }

  // The drawn body takes the place of the plate, so nothing changes its size.
  function pickBodilessLook() {
    const bodilessLook = {
      backgroundColor: design.transparent,
      borderWidth: 0,
      paddingHorizontal: chosenSize.paddingHorizontal,
    }

    if (variant == 'outline' && joint == null) {
      bodilessLook.paddingHorizontal += 1
    }

    return [
      looks.plate,
      chosenSize,
      bodilessLook,
      isDisabled && isIconOnly && looks.disabled,
    ]
  }

  function isBodyShown({ pressed }: ButtonFaceProps): boolean {
    if (isAsking) {
      return true
    }

    if (isLiquid == false) {
      return false
    }

    const isGivingWay = pressed && isPressBlocked == false

    return moment != 'rest' || isGivingWay || isBodyAtRest == false
  }

  // On a dark or colored ground the app gives the ring its color with the style.
  function pickFaceLook(face: ButtonFaceProps) {
    const { outlineColor } = StyleSheet.flatten(style) ?? {}

    if (outlineColor == null) {
      return pickPressedLook(face)
    }

    return [...pickPressedLook(face), { outlineColor }]
  }

  function pickPressedLook({ pressed }: ButtonFaceProps) {
    if (isBodyShown({ pressed })) {
      return pickBodilessLook()
    }

    if (isDisabled) {
      return joinWithGroup([
        looks.plate,
        chosenSize,
        chosenLook.plate,
        looks.disabled,
      ])
    }

    if (pressed && isPressBlocked == false) {
      return joinWithGroup([
        looks.plate,
        chosenSize,
        chosenLook.plate,
        chosenLook.pressed,
        looks.pressed,
      ])
    }

    return joinWithGroup([looks.plate, chosenSize, chosenLook.plate])
  }

  function pickLabelLook({ pressed }: ButtonFaceProps) {
    if (isLiquid && moment == 'disabled') {
      return [looks.label, chosenLook.label, looks.drainedLabel]
    }

    const isLinkPressed = pressed

    if (isLinkPressed == false) {
      return [looks.label, chosenLook.label]
    }

    const isLink = variant == 'link'

    if (isLink == false) {
      return [looks.label, chosenLook.label]
    }

    return [looks.label, chosenLook.label, looks.linkLabelPressed]
  }

  function showLabelAndIcon({ pressed }: ButtonFaceProps) {
    if (isIconOnly) {
      return icon
    }

    const labelLook = pickLabelLook({ pressed })
    const words = (
      <Text numberOfLines={1} style={labelLook}>
        {label}
      </Text>
    )

    if (icon == null) {
      return words
    }

    return (
      <View style={looks.iconAndLabel}>
        {showIcon()}
        {words}
      </View>
    )
  }

  // An icon made for the colored plate can't be seen on the empty one, so a lock
  // takes its place. With a reason the lock says that a press tells more.
  function showIcon() {
    const isDrained = isLiquid && moment == 'disabled'
    let lockColor: string = chosenLook.label.color

    if (isDrained) {
      lockColor = design.mutedForeground
    }

    if (isLocked || (isDrained && hasColoredPlate)) {
      return (
        <View>
          <View style={looks.hiddenIcon}>{icon}</View>
          <View style={looks.lock}>
            <LockSign
              color={lockColor}
              side={readLockSide(chosenSize.height)}
            />
          </View>
        </View>
      )
    }

    if (isDrained) {
      return <View style={looks.disabled}>{icon}</View>
    }

    return icon
  }

  function pickPaint(isPressed: boolean) {
    let plate = chosenLook.plate.backgroundColor
    let border = null
    let drained = design.secondary
    let failed = design.destructive
    let firstChoice = design.primary

    if (isPressed && isAsking == false) {
      plate = chosenLook.pressed.backgroundColor
    }

    if (variant == 'outline' && joint == null) {
      border = design.border
      drained = design.background
    }

    if (hasNoPlate) {
      drained = design.transparent
      failed = design.transparent
    }

    if (variant == 'destructive') {
      firstChoice = design.destructive
    }

    return {
      plate,
      border,
      drained,
      failed,
      firstChoice,
      secondChoice: design.secondary,
    }
  }

  function pickInk() {
    let failed = design.destructiveForeground
    let firstChoice = design.primaryForeground

    if (hasNoPlate) {
      failed = design.destructiveInk
    }

    if (variant == 'destructive') {
      firstChoice = design.destructiveForeground
    }

    return {
      label: chosenLook.label.color,
      failed,
      firstChoice,
      secondChoice: design.secondaryForeground,
    }
  }

  // A drop of a white or an empty plate couldn't be seen beside the button.
  function pickDropColor(): string | null {
    if (isLiquid == false) {
      return null
    }

    if (hasColoredPlate) {
      return chosenLook.plate.backgroundColor
    }

    return design.destructive
  }

  // Its icon has the color of the plate, so it can only stand on such a plate.
  function pickChoiceIcon() {
    if (hasColoredPlate && isIconOnly == false) {
      return icon
    }

    return null
  }

  function showLiquid(labelAndIcon: ReactNode, pressed: boolean) {
    const isGivingWay = pressed && isPressBlocked == false

    return (
      <ButtonLiquid
        canLieFlat={hasNoPlate == false}
        choiceIcon={pickChoiceIcon()}
        corner={design.radiusMedium}
        height={chosenSize.height}
        ink={pickInk()}
        isBodyShown={isBodyShown({ pressed })}
        isMoving={isLiquid}
        isPressed={isGivingWay}
        moment={moment}
        nudge={nudge}
        onRestChange={setIsBodyAtRest}
        onSplit={setSplit}
        paint={pickPaint(isGivingWay)}
        split={split}
        touch={touch}
        unreadCount={showUnreadCount()}
        words={answerWords}
      >
        {labelAndIcon}
      </ButtonLiquid>
    )
  }

  function renderButtonFace({ pressed }: ButtonFaceProps) {
    const labelAndIcon = showLabelAndIcon({ pressed })
    const isDrawn = isLiquid || isAsking

    if (isDrawn == false && status == null && canHaveUnread == false) {
      return labelAndIcon
    }

    if (isDrawn) {
      return showLiquid(labelAndIcon, pressed)
    }

    return (
      <>
        {status == null && labelAndIcon}

        {status != null && (
          <ButtonStatusFace
            color={chosenLook.label.color}
            markSide={readMarkSide(chosenSize.height)}
            status={shownStatus}
          >
            {labelAndIcon}
          </ButtonStatusFace>
        )}

        {showUnreadCount()}
      </>
    )
  }

  function showUnreadCount() {
    if (canHaveUnread == false) {
      return null
    }

    return (
      <ButtonUnreadCount
        count={count ?? null}
        dropColor={pickDropColor()}
        hasBarePlate={hasBarePlate}
        hasDot={hasDot == true}
      />
    )
  }

  const canSaySomething =
    status != null || confirm != null || disabledReason != null
  const isAboveItsNeighbors = note != null || isAsking

  // A button with a reason can be reached and pressed, so that the reason is
  // found by everybody. It still counts as disabled.
  return (
    <Entrance
      preset={entrance}
      style={[style, isAboveItsNeighbors && looks.aboveNeighbors]}
    >
      <Pressable
        accessibilityHint={pickHint(isLocked, disabledReason)}
        accessibilityLabel={readSpokenLabel()}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: isBusy || undefined }}
        {...describeDisabled(isDisabled, isLocked)}
        hitSlop={readTouchMargin(chosenSize.height)}
        onKeyDown={keepByEscape}
        onPress={handlePress}
        onPressIn={handlePressIn}
        ref={buttonNode}
        style={pickFaceLook}
      >
        {renderButtonFace}
      </Pressable>

      {isAsking && split != null && (
        <>
          {/* A press between the two choices is no answer. */}
          <View
            aria-hidden={true}
            style={[
              looks.secondChoice,
              {
                start: split.firstEnd,
                width: split.secondStart - split.firstEnd,
                height: chosenSize.height,
              },
            ]}
          />
          <Pressable
            accessibilityHint={question?.question}
            accessibilityLabel={answerWords.no}
            accessibilityRole="button"
            hitSlop={readTouchMargin(chosenSize.height)}
            onKeyDown={keepByEscape}
            onPress={keepAsItWas}
            ref={safeAnswerNode}
            style={[
              looks.secondChoice,
              {
                start: split.secondStart,
                width: split.end - split.secondStart,
                height: chosenSize.height,
              },
            ]}
          />
        </>
      )}

      {isLiquid && isDisabled && isLocked == false && (
        <View
          aria-hidden={true}
          onStartShouldSetResponder={refuseAndPassOn}
          style={StyleSheet.absoluteFill}
        />
      )}

      {note != null && (isAsking == false || split != null) && (
        <ButtonNote
          buttonHeight={chosenSize.height}
          key={note}
          lowerBy={pickNoteDepth()}
          reach={readReach(isAsking, split)}
          words={note}
        />
      )}

      {canSaySomething && <Announcement words={pickAnnouncement()} />}
    </Entrance>
  )
}

function readQuestion(
  confirm: string | ButtonQuestion | undefined,
): ButtonQuestion | null {
  if (typeof confirm == 'string') {
    return { question: confirm }
  }

  return confirm ?? null
}

interface ButtonSituation {
  isDisabled: boolean
  isIconOnly: boolean
  status: ButtonStatus
  isAsking: boolean
}

export function pickMoment({
  isDisabled,
  isIconOnly,
  status,
  isAsking,
}: ButtonSituation): ButtonMoment {
  // The color of an icon can't change with the plate. It only gets paler.
  if (isDisabled && isIconOnly) {
    return 'rest'
  }

  if (isDisabled) {
    return 'disabled'
  }

  switch (status) {
    case 'loading':
      return 'working'

    case 'done':
      return 'done'

    case 'failed':
      if (isAsking) {
        return 'asking'
      }

      return 'failed'

    case 'idle':
      if (isAsking) {
        return 'asking'
      }

      return 'rest'
  }
}

// A locked button says that it is disabled, and still takes the press.
function describeDisabled(isDisabled: boolean, isLocked: boolean) {
  if (isLocked) {
    return { 'aria-disabled': true }
  }

  return { disabled: isDisabled }
}

function pickHint(isLocked: boolean, reason: string | undefined) {
  if (isLocked) {
    return reason
  }

  return undefined
}

// How far the two answers reach. They may be wider than the button was.
function readReach(isAsking: boolean, split: ButtonSplit | null): number {
  if (isAsking) {
    return split?.end ?? 0
  }

  return 0
}

function readLockSide(buttonHeight: number) {
  return Math.max(Math.round(buttonHeight * 0.41), 14)
}

const NO_NUDGE: ButtonNudge = { number: 0, kind: 'refusal' }
const REFUSAL_MILLISECONDS = 2400

export function readButtonHeight(design: Design, size: ButtonSize = 'md') {
  switch (size) {
    case 'xs':
    case 'icon-xs':
      return design.controlHeightExtraSmall

    case 'sm':
    case 'icon-sm':
      return design.controlHeightSmall

    case 'md':
    case 'icon':
      return design.controlHeight

    case 'lg':
    case 'icon-lg':
      return design.controlHeightLarge
  }
}

function readMarkSide(buttonHeight: number) {
  return Math.round(buttonHeight / 2)
}

const ICON_SIZES: readonly ButtonSize[] = [
  'icon',
  'icon-xs',
  'icon-sm',
  'icon-lg',
]
const ICON_PADDING = 0
const COMFORTABLE_TOUCH_HEIGHT = 44

function readTouchMargin(buttonHeight: number) {
  if (buttonHeight >= COMFORTABLE_TOUCH_HEIGHT) {
    return 0
  }

  return (COMFORTABLE_TOUCH_HEIGHT - buttonHeight) / 2
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      alignItems: 'center',
      justifyContent: 'center',
    },
    sizeExtraSmall: {
      height: design.controlHeightExtraSmall,
      paddingHorizontal: design.buttonPaddingExtraSmall,
    },
    sizeSmall: {
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
    },
    sizeMedium: {
      height: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    sizeLarge: {
      height: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingLarge,
    },
    sizeIconExtraSmall: {
      width: design.controlHeightExtraSmall,
      height: design.controlHeightExtraSmall,
      paddingHorizontal: ICON_PADDING,
    },
    sizeIconSmall: {
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      paddingHorizontal: ICON_PADDING,
    },
    sizeIcon: {
      width: design.controlHeight,
      height: design.controlHeight,
      paddingHorizontal: ICON_PADDING,
    },
    sizeIconLarge: {
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      paddingHorizontal: ICON_PADDING,
    },
    primaryPlate: {
      backgroundColor: design.primary,
    },
    primaryPressed: {
      backgroundColor: design.primaryPressed,
    },
    destructivePlate: {
      backgroundColor: design.destructive,
    },
    destructivePressed: {
      backgroundColor: design.destructivePressed,
    },
    outlinePlate: {
      backgroundColor: design.background,
      borderWidth: 1,
      borderColor: design.border,
    },
    outlinePressed: {
      backgroundColor: design.accent,
    },
    secondaryPlate: {
      backgroundColor: design.secondary,
    },
    secondaryPressed: {
      backgroundColor: design.secondaryPressed,
    },
    ghostPlate: {
      backgroundColor: design.transparent,
    },
    ghostPressed: {
      backgroundColor: design.accent,
    },
    linkPlate: {
      backgroundColor: design.transparent,
    },
    linkPressed: {
      backgroundColor: design.transparent,
    },
    pressed: {
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    drainedLabel: {
      color: design.mutedForeground,
    },
    hiddenIcon: {
      opacity: 0,
    },
    lock: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondChoice: {
      position: 'absolute',
      top: 0,
      borderRadius: design.radiusMedium,
    },
    aboveNeighbors: {
      zIndex: 1,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    iconAndLabel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    primaryLabel: {
      color: design.primaryForeground,
    },
    destructiveLabel: {
      color: design.destructiveForeground,
    },
    outlineLabel: {
      color: design.foreground,
    },
    secondaryLabel: {
      color: design.secondaryForeground,
    },
    ghostLabel: {
      color: design.foreground,
    },
    linkLabel: {
      color: design.primaryInk,
    },
    linkLabelPressed: {
      textDecorationLine: 'underline',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickButtonSize(size: ButtonSize, looks: Looks) {
  switch (size) {
    case 'xs':
      return looks.sizeExtraSmall

    case 'sm':
      return looks.sizeSmall

    case 'md':
      return looks.sizeMedium

    case 'lg':
      return looks.sizeLarge

    case 'icon':
      return looks.sizeIcon

    case 'icon-xs':
      return looks.sizeIconExtraSmall

    case 'icon-sm':
      return looks.sizeIconSmall

    case 'icon-lg':
      return looks.sizeIconLarge
  }
}

function pickButtonLook(variant: ButtonVariant, looks: Looks) {
  switch (variant) {
    case 'destructive':
      return {
        plate: looks.destructivePlate,
        pressed: looks.destructivePressed,
        label: looks.destructiveLabel,
      }

    case 'outline':
      return {
        plate: looks.outlinePlate,
        pressed: looks.outlinePressed,
        label: looks.outlineLabel,
      }

    case 'secondary':
      return {
        plate: looks.secondaryPlate,
        pressed: looks.secondaryPressed,
        label: looks.secondaryLabel,
      }

    case 'ghost':
      return {
        plate: looks.ghostPlate,
        pressed: looks.ghostPressed,
        label: looks.ghostLabel,
      }

    case 'link':
      return {
        plate: looks.linkPlate,
        pressed: looks.linkPressed,
        label: looks.linkLabel,
      }

    case 'primary':
      return {
        plate: looks.primaryPlate,
        pressed: looks.primaryPressed,
        label: looks.primaryLabel,
      }
  }
}

prepareLooks(describeLooks)

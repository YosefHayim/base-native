import {
  type ComponentRef,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { neverScrolls } from '../device/web-touches'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { VoiceNoteButton, VoiceNoteMark } from './voice-note-parts'
import {
  CANCEL_DISTANCE,
  formatSeconds,
  type HoldMove,
  keepBetween,
  keepTrimInside,
  LOCK_DISTANCE,
  readHoldEnd,
  type VoiceNoteTrim,
} from './voice-note-rules'
import {
  useIsRightToLeft,
  VoiceNoteWave,
  VoiceNoteWaveTrack,
} from './voice-note-wave'
import { englishVoiceNoteWords } from './voice-note-words'

export type { VoiceNoteTrim } from './voice-note-rules'

export type VoiceNoteState = 'idle' | 'holding' | 'locked' | 'review'

export interface VoiceNoteLabels {
  recordLabel: string
  stopLabel: string
  cancelLabel: string
  sendLabel: string
  deleteLabel: string
  playLabel: string
  pauseLabel: string
  positionLabel: string
  trimStartLabel: string
  trimEndLabel: string
  holdHint: string
  slideHint: string
  releaseHint: string
  tooShortHint: string
  recordingLabel: string
  cancelledLabel: string
  sentLabel: string
}

interface VoiceNoteProps extends Partial<VoiceNoteLabels> {
  levels: number[]
  seconds: number
  layout?: 'recorder' | 'note'
  // At recording, the app has already started the microphone.
  defaultState?: 'idle' | 'recording' | 'review'
  // It then stops by itself, and nothing is lost.
  maxSeconds?: number
  playing?: boolean
  onPlayingChange?: (isPlaying: boolean) => void
  position?: number
  onSeek?: (seconds: number) => void
  trim?: VoiceNoteTrim
  onTrimChange?: (trim: VoiceNoteTrim) => void
  onStart?: () => void
  onStop?: () => void
  onCancel?: () => void
  onSend?: (trim: VoiceNoteTrim) => void
  // Somebody listened to the note and threw it away.
  onDelete?: () => void
  numberEffect?: NumberEffect
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

type Notice = 'none' | 'tooShort' | 'cancelled' | 'sent'

interface HoldButtonProps {
  isHolding: boolean
  label: string
  disabled: boolean
  level: number
  move: HoldMove
  onHoldStart: () => void
  onHoldMove: (move: HoldMove) => void
  onHoldEnd: (move: HoldMove, heldMilliseconds: number) => void
  onHoldLost: () => void
  onHandsFree: () => void
  onStop: () => void
  isLocked: boolean
  takesFocus: boolean
}

const STILL: HoldMove = { towardCancel: 0, upward: 0 }

function pickFirstState(
  defaultState: 'idle' | 'recording' | 'review',
): VoiceNoteState {
  if (defaultState == 'recording') {
    return 'locked'
  }

  return defaultState
}

export function VoiceNote({
  levels,
  seconds,
  layout = 'recorder',
  defaultState = 'idle',
  maxSeconds = Infinity,
  playing,
  onPlayingChange,
  position,
  onSeek,
  trim,
  onTrimChange,
  onStart,
  onStop,
  onCancel,
  onSend,
  onDelete,
  numberEffect,
  disabled = false,
  style,
  recordLabel,
  stopLabel,
  cancelLabel,
  sendLabel,
  deleteLabel,
  playLabel,
  pauseLabel,
  positionLabel,
  trimStartLabel,
  trimEndLabel,
  holdHint,
  slideHint,
  releaseHint,
  tooShortHint,
  recordingLabel,
  cancelledLabel,
  sentLabel,
}: VoiceNoteProps) {
  const words = useWords('voiceNote', englishVoiceNoteWords, {
    record: recordLabel,
    stopRecording: stopLabel,
    cancelRecording: cancelLabel,
    send: sendLabel,
    deleteNote: deleteLabel,
    play: playLabel,
    pause: pauseLabel,
    positionInNote: positionLabel,
    trimStart: trimStartLabel,
    trimEnd: trimEndLabel,
    holdHint,
    slideHint,
    releaseHint,
    tooShortHint,
    recording: recordingLabel,
    recordingCancelled: cancelledLabel,
    noteSent: sentLabel,
  })
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const firstState = pickFirstState(defaultState)
  const [state, setState] = useState(firstState)
  const [notice, setNotice] = useState<Notice>('none')
  const [move, setMove] = useState(STILL)
  const [ownPlaying, setOwnPlaying] = useState(false)
  const [ownPosition, setOwnPosition] = useState(0)
  const [ownTrim, setOwnTrim] = useState({ start: 0, end: Infinity })
  const [scatter] = useState(function createScatter() {
    // Fallen, so the quiet recorder shows its words and no bars.
    return new Animated.Value(Number(firstState != 'locked'))
  })

  // Read by the handlers, so two events before the next drawing run once.
  const currentState = useRef(firstState)

  const isPlaying = playing ?? ownPlaying
  const shownTrim = keepTrimInside({ trim: trim ?? ownTrim, seconds })
  const shownPosition = keepBetween(
    position ?? ownPosition,
    shownTrim.start,
    shownTrim.end,
  )
  const isRecording = state == 'holding' || state == 'locked'
  const isCancelNear = move.towardCancel >= CANCEL_DISTANCE

  // What this recording has delivered, to notice the app starting it over.
  const heard = useRef({ count: 0, hasGrown: false })
  const [isJustStopped, setIsJustStopped] = useState(false)
  // The pressed button leaves the screen after sending, deleting or cancelling,
  // so the keyboard goes to the recorder.
  const [recorderTakesFocus, setRecorderTakesFocus] = useState(false)

  useEffect(function cancelWhenTheAppStops() {
    if (isRecordingNow() == false) {
      return
    }

    const before = heard.current
    const isStartedOver = before.hasGrown && levels.length < before.count
    const hasGrown = before.count > 0 && levels.length > before.count

    heard.current = {
      count: levels.length,
      hasGrown: before.hasGrown || hasGrown,
    }

    if (disabled || isStartedOver) {
      cancelRecording('cancelled')
    }
  })

  const isTimeUp = seconds >= maxSeconds
  const stopAtTheEnd = useEffectEvent(stopRecording)

  useEffect(
    function endWhenTimeIsUp() {
      if (isTimeUp) {
        stopAtTheEnd()
      }
    },
    [isTimeUp],
  )

  // A screen that is left in the middle of a recording tells the app to stop.
  const cancelOnLeave = useRef(onCancel)

  useEffect(function rememberCancel() {
    cancelOnLeave.current = onCancel
  })

  useEffect(function cancelWhenGone() {
    return function cancelUnfinished() {
      const last = currentState.current

      if (last != 'holding' && last != 'locked') {
        return
      }

      if (cancelOnLeave.current != null) {
        cancelOnLeave.current()
      }
    }
  }, [])

  function changeState(next: VoiceNoteState) {
    currentState.current = next
    setState(next)
    setMove(STILL)
  }

  function changePlaying(next: boolean) {
    setOwnPlaying(next)

    if (onPlayingChange != null) {
      onPlayingChange(next)
    }
  }

  function seek(wanted: number) {
    setOwnPosition(wanted)

    if (onSeek != null) {
      onSeek(wanted)
    }
  }

  function changeTrim(start: number, end: number) {
    const next = keepTrimInside({ trim: { start, end }, seconds })

    setOwnTrim(next)

    if (onTrimChange != null) {
      onTrimChange(next)
    }
  }

  function startRecording(next: 'holding' | 'locked') {
    if (disabled || currentState.current != 'idle') {
      return
    }

    scatter.stopAnimation()
    scatter.setValue(0)
    setNotice('none')
    setIsJustStopped(false)
    setRecorderTakesFocus(false)
    heard.current = { count: 0, hasGrown: false }
    setOwnTrim({ start: 0, end: Infinity })
    setOwnPosition(0)
    changeState(next)

    if (onStart != null) {
      onStart()
    }
  }

  function isRecordingNow() {
    const now = currentState.current

    return now == 'holding' || now == 'locked'
  }

  function stopRecording() {
    if (isRecordingNow() == false) {
      return
    }

    changeState('review')
    setIsJustStopped(true)

    if (onStop != null) {
      onStop()
    }
  }

  // The bars stay on screen while they fall, then the recorder is ready again.
  function cancelRecording(reason: Notice) {
    if (isRecordingNow() == false) {
      return
    }

    changeState('idle')
    setNotice(reason)

    const falling = Animated.timing(scatter, {
      toValue: 1,
      duration: FALL_MILLISECONDS * timeScale,
      easing: Easing.in(Easing.quad),
      useNativeDriver: canUseNativeDriver(),
    })

    falling.start()

    if (onCancel != null) {
      onCancel()
    }
  }

  function leaveNote() {
    changePlaying(false)
    changeState('idle')
    setRecorderTakesFocus(true)
    scatter.setValue(1)
  }

  function sendNote() {
    if (currentState.current != 'review') {
      return
    }

    leaveNote()
    setNotice('sent')

    if (onSend != null) {
      onSend(shownTrim)
    }
  }

  function deleteNote() {
    if (currentState.current != 'review') {
      return
    }

    leaveNote()
    setNotice('none')

    if (onDelete != null) {
      onDelete()
    }
  }

  function followHold(next: HoldMove) {
    if (currentState.current != 'holding') {
      return
    }

    if (next.upward >= LOCK_DISTANCE && next.towardCancel < CANCEL_DISTANCE) {
      scatter.setValue(0)
      changeState('locked')
      return
    }

    setMove(next)

    // The wave jumps apart at the very point where letting go cancels.
    if (next.towardCancel >= CANCEL_DISTANCE) {
      scatter.setValue(PULL_APART)
      return
    }

    const pulled = keepBetween(next.towardCancel, 0, CANCEL_DISTANCE)

    scatter.setValue((pulled / CANCEL_DISTANCE) * PULL_BEFORE_CANCEL)
  }

  function endHold(last: HoldMove, heldMilliseconds: number) {
    if (currentState.current != 'holding') {
      return
    }

    const outcome = readHoldEnd({ move: last, heldMilliseconds })

    switch (outcome) {
      case 'cancel':
        cancelRecording('cancelled')
        return

      case 'tooShort':
        cancelRecording('tooShort')
        return

      case 'lock':
        changeState('locked')
        return

      case 'keep':
        stopRecording()
        return
    }
  }

  // The page or the phone took the finger: nothing recorded is lost.
  function keepHandsFree() {
    if (currentState.current == 'holding') {
      scatter.setValue(0)
      changeState('locked')
    }
  }

  function cancelByPerson() {
    cancelRecording('cancelled')
    setRecorderTakesFocus(true)
  }

  function togglePlaying() {
    changePlaying(isPlaying == false)
  }

  let playSign: 'play' | 'pause' = 'play'
  let playWords = words.play

  if (isPlaying) {
    playSign = 'pause'
    playWords = words.pause
  }

  let playedWhileRecording = 1

  if (isCancelNear) {
    playedWhileRecording = 0
  }

  const playButton = (
    <VoiceNoteButton
      takesFocus={isJustStopped}
      disabled={disabled}
      label={`${playWords}, ${formatSeconds(seconds)}`}
      look="soft"
      onPress={togglePlaying}
      sign={playSign}
    />
  )

  let trimHandler: typeof changeTrim | undefined

  if (layout == 'recorder') {
    trimHandler = changeTrim
  }

  const track = (
    <VoiceNoteWaveTrack
      describeSeconds={formatSeconds}
      end={shownTrim.end}
      levels={levels}
      onSeek={seek}
      onTrim={trimHandler}
      playing={isPlaying}
      position={shownPosition}
      positionLabel={words.positionInNote}
      seconds={seconds}
      start={shownTrim.start}
      trimEndLabel={words.trimEnd}
      trimStartLabel={words.trimStart}
    />
  )

  if (layout == 'note') {
    return (
      <View style={[looks.frame, looks.noteRow, style]}>
        {playButton}
        {track}
        <MovingNumber effect={numberEffect} style={looks.time}>
          {formatSeconds(seconds)}
        </MovingNumber>
      </View>
    )
  }

  if (state == 'review') {
    const playedTime = formatSeconds(shownPosition - shownTrim.start)
    const keptTime = formatSeconds(shownTrim.end - shownTrim.start)
    const reviewTime = `${playedTime} / ${keptTime}`

    return (
      <View style={[looks.frame, looks.review, style]}>
        <View style={looks.trimRow}>
          {playButton}
          {track}
        </View>
        <View style={looks.noteRow}>
          <VoiceNoteButton
            label={words.deleteNote}
            onPress={deleteNote}
            sign="bin"
          />
          <MovingNumber
            effect={numberEffect}
            frameStyle={looks.grow}
            style={[looks.time, looks.grow]}
          >
            {reviewTime}
          </MovingNumber>
          <VoiceNoteButton
            disabled={disabled}
            label={words.send}
            look="solid"
            onPress={sendNote}
            sign="send"
          />
        </View>
      </View>
    )
  }

  let status = ''

  if (isRecording) {
    status = words.recording
  }

  if (notice == 'cancelled') {
    status = words.recordingCancelled
  }

  if (notice == 'sent') {
    status = words.noteSent
  }

  let underLine = words.slideHint

  if (isCancelNear) {
    underLine = words.releaseHint
  }

  let idleLine = words.holdHint

  if (notice == 'tooShort') {
    idleLine = words.tooShortHint
  }

  const roomForButton = { marginEnd: GROWN_ROOM + readButtonShift(move) }

  let buttonWords = words.record

  if (isRecording) {
    buttonWords = words.stopRecording
  }

  function cancelByEscape(event: KeyDownEvent) {
    if (event.nativeEvent.key == 'Escape') {
      cancelByPerson()
    }
  }

  return (
    <View
      onKeyDown={cancelByEscape}
      style={[looks.frame, looks.recorder, style]}
    >
      <Text accessibilityLiveRegion="polite" style={looks.unseen}>
        {status}
      </Text>

      {state == 'locked' && (
        <VoiceNoteButton
          label={words.cancelRecording}
          onPress={cancelByPerson}
          sign="bin"
        />
      )}

      <View style={[looks.middle, state == 'holding' && roomForButton]}>
        {isRecording && (
          <>
            <View style={looks.liveRow}>
              <MovingNumber effect={numberEffect} style={looks.time}>
                {formatSeconds(seconds)}
              </MovingNumber>
              <View style={looks.grow}>
                <VoiceNoteWave
                  levels={levels}
                  played={playedWhileRecording}
                  scatter={scatter}
                  shows="latest"
                />
              </View>
            </View>
            {state == 'holding' && (
              <Text style={[looks.hint, isCancelNear && looks.strongHint]}>
                {underLine}
              </Text>
            )}
          </>
        )}

        {state == 'idle' && (
          <>
            <View pointerEvents="none" style={looks.fallen}>
              <VoiceNoteWave levels={levels} scatter={scatter} shows="latest" />
            </View>
            <View style={looks.liveRow}>
              <View style={looks.quietLine} />
              <Text style={looks.idleLine}>{idleLine}</Text>
            </View>
          </>
        )}
      </View>

      {state == 'holding' && (
        <View aria-hidden={true} pointerEvents="none" style={looks.lock}>
          <LockSign upward={move.upward} />
        </View>
      )}

      {/* One button in every state, so the keyboard stays on it. */}
      <HoldButton
        disabled={disabled}
        isHolding={state == 'holding'}
        isLocked={state == 'locked'}
        label={buttonWords}
        level={levels.at(-1) ?? 0}
        move={move}
        onHandsFree={function recordHandsFree() {
          startRecording('locked')
        }}
        onHoldEnd={endHold}
        onHoldLost={keepHandsFree}
        onHoldMove={followHold}
        onHoldStart={function recordWhileHeld() {
          startRecording('holding')
        }}
        onStop={stopRecording}
        takesFocus={recorderTakesFocus}
      />
    </View>
  )
}

function readButtonShift(move: HoldMove) {
  return keepBetween(move.towardCancel, 0, CANCEL_DISTANCE) / 3
}

function LockSign({ upward }: { upward: number }) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const rise = { transform: [{ translateY: -keepBetween(upward, 0, 40) / 4 }] }

  return (
    <View style={[looks.lockPill, rise]}>
      <VoiceNoteMark ink={design.foreground} side={18} sign="lock" />
      <Text style={looks.chevron}>⌃</Text>
    </View>
  )
}

function HoldButton({
  isHolding,
  label,
  disabled,
  level,
  move,
  onHoldStart,
  onHoldMove,
  onHoldEnd,
  onHoldLost,
  onHandsFree,
  onStop,
  isLocked,
  takesFocus,
}: HoldButtonProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const button = useRef<ComponentRef<typeof View>>(null)
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()
  const grab = useRef({ pageX: 0, pageY: 0, time: 0, wasLocked: false })
  const hasPointerPressed = useRef(false)
  const [growth] = useState(function createGrowth() {
    return new Animated.Value(0)
  })

  useEffect(
    function takeFocus() {
      if (takesFocus && button.current != null) {
        button.current.focus()
      }
    },
    [takesFocus],
  )

  useEffect(
    function growUnderFinger() {
      const growing = Animated.spring(growth, {
        toValue: Number(isHolding),
        speed: 24,
        bounciness: 6,
        useNativeDriver: canUseNativeDriver(),
      })

      if (isMotionReduced) {
        growth.setValue(Number(isHolding))
        return
      }

      growing.start()
    },
    [isHolding, isMotionReduced, growth],
  )

  function readMove(event: GestureResponderEvent): HoldMove {
    const { pageX, pageY } = event.nativeEvent
    let towardCancel = grab.current.pageX - pageX

    if (isRightToLeft) {
      towardCancel = -towardCancel
    }

    return { towardCancel, upward: grab.current.pageY - pageY }
  }

  function takeHold(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    grab.current = { pageX, pageY, time: Date.now(), wasLocked: isLocked }

    if (isLocked == false) {
      onHoldStart()
    }
  }

  function follow(event: GestureResponderEvent) {
    onHoldMove(readMove(event))
  }

  function release(event: GestureResponderEvent) {
    // A press that began on the locked recording is the press on stop.
    if (grab.current.wasLocked) {
      onStop()
      return
    }

    onHoldEnd(readMove(event), Date.now() - grab.current.time)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != ' ' && key != 'Enter') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()

    if (repeat != true) {
      pressWithoutPointer()
    }
  }

  function rememberPointer() {
    hasPointerPressed.current = true
  }

  // A click that no mouse or finger started comes from a screen reader.
  function handleClick() {
    if (hasPointerPressed.current) {
      hasPointerPressed.current = false
      return
    }

    pressWithoutPointer()
  }

  function canTakeTouch() {
    return disabled == false
  }

  function keepTouch() {
    return false
  }

  function pressWithoutPointer() {
    if (isHolding || isLocked) {
      onStop()
      return
    }

    onHandsFree()
  }

  let sign: 'mic' | 'stop' = 'mic'

  if (isLocked) {
    sign = 'stop'
  }

  // The button goes only part of the way, so it never reaches the words.
  let towardSide = -readButtonShift(move)

  if (isRightToLeft) {
    towardSide = -towardSide
  }

  const rise = -keepBetween(move.upward, 0, LOCK_DISTANCE)
  const follows = {
    transform: [{ translateX: towardSide }, { translateY: rise }],
  }
  const swell = growth.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  })
  const halo = growth.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.55 + keepBetween(level, 0, 1) * 0.5],
  })
  const webClicks = { onClick: handleClick, onPointerDown: rememberPointer }

  return (
    <View
      accessibilityActions={[{ name: 'activate', label }]}
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessible={true}
      onAccessibilityAction={pressWithoutPointer}
      onKeyDown={handleKeyDown}
      onResponderGrant={takeHold}
      onResponderMove={follow}
      onResponderRelease={release}
      onResponderTerminate={onHoldLost}
      onResponderTerminationRequest={keepTouch}
      onStartShouldSetResponder={canTakeTouch}
      ref={button}
      style={[looks.hold, follows, disabled && looks.disabled]}
      tabIndex={0}
      {...(Platform.OS == 'web' && webClicks)}
    >
      <Animated.View
        pointerEvents="none"
        style={[looks.halo, { opacity: growth, transform: [{ scale: halo }] }]}
      />
      <Animated.View
        pointerEvents="none"
        style={[looks.disc, { transform: [{ scale: swell }] }]}
      >
        <VoiceNoteMark ink={design.primaryForeground} side={24} sign={sign} />
      </Animated.View>
    </View>
  )
}

const PULL_BEFORE_CANCEL = 0.12
const GROWN_ROOM = 22
const PULL_APART = 0.3
const FALL_MILLISECONDS = 520
const HOLD_SIDE = 52

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    },
    recorder: {
      minHeight: 76,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 11,
    },
    review: {
      padding: 12,
      gap: 8,
    },
    quietLine: {
      flex: 1,
      height: 1,
      backgroundColor: design.border,
    },
    trimRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    noteRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 2,
    },
    middle: {
      flex: 1,
      minHeight: 52,
      justifyContent: 'center',
      paddingStart: 4,
    },
    liveRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    grow: {
      flex: 1,
    },
    time: {
      minWidth: 32,
      color: design.foreground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    hint: {
      color: design.mutedForeground,
      fontSize: 12,
      textAlign: 'center',
    },
    strongHint: {
      color: design.foreground,
      fontWeight: '600',
    },
    idleLine: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      paddingEnd: 6,
    },
    fallen: {
      position: 'absolute',
      start: 46,
      end: 0,
    },
    unseen: {
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      opacity: 0,
    },
    lock: {
      position: 'absolute',
      end: 15,
      bottom: 96,
    },
    lockPill: {
      width: 44,
      paddingVertical: 10,
      alignItems: 'center',
      gap: 4,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.card,
      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.12)',
    },
    chevron: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 14,
    },
    hold: {
      width: HOLD_SIDE,
      height: HOLD_SIDE,
      zIndex: 1,
      borderRadius: HOLD_SIDE / 2,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    halo: {
      position: 'absolute',
      width: HOLD_SIDE,
      height: HOLD_SIDE,
      borderRadius: HOLD_SIDE / 2,
      backgroundColor: design.secondary,
    },
    disc: {
      width: HOLD_SIDE,
      height: HOLD_SIDE,
      borderRadius: HOLD_SIDE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.primary,
      boxShadow:
        'inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 6px 16px rgba(0, 0, 0, 0.22)',
    },
  })

  return looks
}

prepareLooks(describeLooks)

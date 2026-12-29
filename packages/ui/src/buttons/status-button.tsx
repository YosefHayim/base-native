import { type ReactNode, useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { SharedWords, SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import {
  Button,
  type ButtonProps,
  useButtonPlate,
  usePressMovement,
} from './button'
import { joinableControls } from './button-joint'
import { ButtonNote } from './button-note'
import { Liquid } from './press-movements/liquid'
import { readFlatDepth } from './press-movements/liquid-pose'
import { SharedButtonStatus, StatusLiquid } from './status-button-liquid'
import type { ButtonStatus } from './status-button-pose'
import { StatusButtonSign } from './status-button-sign'
import { useShownStatus } from './use-shown-status'

export type { ButtonStatus } from './status-button-pose'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    statusButton: StatusButtonWords
  }
}

export interface StatusButtonWords
  extends Pick<SharedWords, 'loading' | 'tryAgain'> {
  finished: string
  failed: string
}

const englishWords = {
  // Seen for a moment on a button that has the room for it, and heard.
  finished: 'Done',
  // Only heard, with a screen reader.
  failed: 'Failed',
}

export interface StatusButtonProps
  extends Omit<ButtonProps, 'blocked' | 'onRefusedPress'> {
  status?: ButtonStatus | undefined
  // Called with idle when done or failed has turned back by itself.
  onStatusChange?: ((nextStatus: ButtonStatus) => void) | undefined
  // Beside the failed button, which then stays failed until the next try.
  failedReason?: string | undefined
  // Shown when somebody presses the disabled button.
  disabledReason?: string | undefined
  words?: SomeWords<StatusButtonWords> | undefined
}

// A button that says what its press is doing: it works, it is done, or it failed
// and why. It also says why it can't be pressed yet. Its width never changes.
export function StatusButton({
  status = 'idle',
  onStatusChange,
  failedReason,
  disabledReason,
  words: passedWords,
  style,
  accessibilityLabel,
  renderFace,
  ...button
}: StatusButtonProps) {
  const { disabled: isDisabled = false, icon, label } = button
  const plate = useButtonPlate(button)
  const words = useWords('statusButton', englishWords, passedWords)
  const isLiquid = usePressMovement(button) == Liquid

  // Counts the refused presses, so that each one shows the reason in full.
  const [refusals, setRefusals] = useState(0)
  const followedStatus = useShownStatus(status, {
    onStatusChange,
    staysFailed: failedReason != null,
  })
  const shownStatus = pickShownStatus(isDisabled, followedStatus)
  const isIconOnly = icon != null && plate.width != null
  const note = pickNote()
  const { outlineColor } = StyleSheet.flatten(style) ?? {}
  let { movement } = button

  if (isDisabled == false && refusals > 0) {
    setRefusals(0)
  }

  if (isLiquid) {
    movement = StatusLiquid
  }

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

  function pickNote(): string | undefined {
    if (isDisabled && refusals > 0) {
      return disabledReason
    }

    if (shownStatus == 'failed') {
      return failedReason
    }

    return undefined
  }

  function showReason() {
    setRefusals(refusals + 1)
  }

  // A disabled button lies flat, and the middle of its note a little lower.
  function pickNoteDepth(): number {
    if (isLiquid && isDisabled && isIconOnly == false && plate.hasPlate) {
      return readFlatDepth(plate.height) / 2
    }

    return 0
  }

  // Voice control presses what it reads on the button, so these words have to
  // be in its name. Where only a sign is drawn, the label stays the name.
  function readSpokenLabel(): string | undefined {
    const shownWord = pickShownWord()

    if (shownWord == null || label.includes(shownWord)) {
      return accessibilityLabel
    }

    return `${shownWord}, ${accessibilityLabel ?? label}`
  }

  function pickShownWord(): string | null {
    if (isLiquid == false || isIconOnly) {
      return null
    }

    switch (shownStatus) {
      case 'done':
        return words.finished

      case 'failed':
        return words.tryAgain

      case 'idle':
      case 'loading':
        return null
    }
  }

  function pickAnnouncement(): string {
    if (shownStatus == 'failed' && note != null) {
      return `${words.failed}. ${note}`
    }

    return note ?? readStatusWords(shownStatus, words)
  }

  function showFace(iconAndLabel: ReactNode) {
    const face = renderFace?.(iconAndLabel) ?? iconAndLabel

    if (isLiquid) {
      return face
    }

    return (
      <StatusButtonSign
        color={plate.labelColor}
        signSide={Math.round(plate.height / 2)}
        status={shownStatus}
      >
        {face}
      </StatusButtonSign>
    )
  }

  return (
    <View style={[style, note != null && looks.aboveNeighbors]}>
      <SharedButtonStatus
        value={{
          status: shownStatus,
          doneWord: words.finished,
          failedWord: words.tryAgain,
        }}
      >
        <Button
          {...button}
          {...(isDisabled &&
            disabledReason != null && {
              accessibilityHint: disabledReason,
              onRefusedPress: showReason,
            })}
          accessibilityLabel={readSpokenLabel()}
          aria-busy={shownStatus == 'loading' || undefined}
          blocked={shownStatus == 'loading' || shownStatus == 'done'}
          movement={movement}
          renderFace={showFace}
          style={outlineColor != null && { outlineColor }}
        />
      </SharedButtonStatus>

      {note != null && (
        <ButtonNote
          buttonHeight={plate.height}
          key={note}
          lowerBy={pickNoteDepth()}
          reach={0}
          words={note}
        />
      )}

      <Announcement words={pickAnnouncement()} />
    </View>
  )
}

// Whatever it was doing, a disabled button only says that it is disabled.
function pickShownStatus(isDisabled: boolean, status: ButtonStatus) {
  if (isDisabled) {
    return 'idle'
  }

  return status
}

function readStatusWords(
  status: ButtonStatus,
  words: StatusButtonWords,
): string {
  switch (status) {
    case 'idle':
      return ''

    case 'loading':
      return words.loading

    case 'done':
      return words.finished

    case 'failed':
      return words.failed
  }
}

const REFUSAL_MILLISECONDS = 2400

const looks = StyleSheet.create({
  aboveNeighbors: {
    zIndex: 1,
  },
})

joinableControls.add(StatusButton)

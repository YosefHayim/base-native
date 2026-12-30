// How a status button works. How it looks is in status-button.tsx.
import { type ReactNode, useEffect, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import type { ButtonProps } from './button'
import { ButtonNote } from './button-note'
import { Liquid } from './press-movements/liquid'
import { readFlatDepth } from './press-movements/liquid-places'
import type {
  ButtonPlate,
  PressMovement,
} from './press-movements/press-movement'
import { SharedButtonStatus, StatusLiquid } from './status-button-liquid'
import { type ButtonStatus, pickPlateStatus } from './status-button-places'
import { StatusButtonSign } from './status-button-sign'
import {
  englishStatusButtonWords,
  type StatusButtonWords,
} from './status-button-words'
import { useShownStatus } from './use-shown-status'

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

// What the file of the button knows about how it looks.
interface ButtonLook {
  plate: ButtonPlate
  movement: PressMovement | null
}

export function useStatusButton(
  {
    status = 'idle',
    onStatusChange,
    failedReason,
    disabledReason,
    words: passedWords,
    style,
    accessibilityLabel,
    'aria-busy': isBusy,
    renderFace,
    ...button
  }: StatusButtonProps,
  { plate, movement: shownMovement }: ButtonLook,
) {
  const { disabled: isDisabled = false, icon, label } = button
  const words = useWords('statusButton', englishStatusButtonWords, passedWords)
  const isLiquid = shownMovement == Liquid

  // Counts the refused presses, so that each one shows the reason in full.
  const [refusals, setRefusals] = useState(0)
  const followedStatus = useShownStatus(status, {
    onStatusChange,
    staysFailed: failedReason != null,
  })
  const plateStatus = pickPlateStatus(isDisabled, followedStatus)
  const isIconOnly = icon != null && plate.width != null
  const note = pickNote()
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

    if (plateStatus == 'failed') {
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

    switch (plateStatus) {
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
    if (plateStatus == 'failed' && note != null) {
      return `${words.failed}. ${note}`
    }

    return note ?? readStatusWords(followedStatus, words)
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
        status={followedStatus}
      >
        {face}
      </StatusButtonSign>
    )
  }

  const buttonProps: ButtonProps = {
    ...button,
    ...(isDisabled &&
      disabledReason != null && {
        accessibilityHint: disabledReason,
        onRefusedPress: showReason,
      }),
    accessibilityLabel: readSpokenLabel(),
    'aria-busy': isBusy || followedStatus == 'loading' || undefined,
    blocked: followedStatus == 'loading' || followedStatus == 'done',
    movement,
    renderFace: showFace,
  }

  return {
    buttonProps,
    plate,
    style,
    note,
    noteDepth: pickNoteDepth(),
    announcement: pickAnnouncement(),
    liquidStatus: {
      status: plateStatus,
      doneWord: words.finished,
      failedWord: words.tryAgain,
    },
  }
}

interface StatusButtonBoxProps {
  statusButton: ReturnType<typeof useStatusButton>
  // While the reason stands over what is around the button.
  noteStyle: StyleProp<ViewStyle>
  children: ReactNode
}

// The reason beside the button, and what a screen reader is told about it.
export function StatusButtonBox({
  statusButton,
  noteStyle,
  children,
}: StatusButtonBoxProps) {
  const { plate, style, note, noteDepth, announcement, liquidStatus } =
    statusButton

  return (
    <View style={[style, note != null && noteStyle]}>
      <SharedButtonStatus value={liquidStatus}>{children}</SharedButtonStatus>

      {note != null && (
        <ButtonNote
          buttonHeight={plate.height}
          key={note}
          lowerBy={noteDepth}
          reach={0}
          words={note}
        />
      )}

      <Announcement words={announcement} />
    </View>
  )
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

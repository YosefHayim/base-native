import { useEffect, useRef, useState } from 'react'

// How far a played talk has come. Each step shows everything before it.
export const EXAMPLE_STEPS = [
  'typing',
  'sent',
  'thinking',
  'running',
  'added',
  'asked-more',
  'answered',
  'trying',
] as const

export type ExampleStep = (typeof EXAMPLE_STEPS)[number]

const LETTER_MILLISECONDS = 34
const CURSOR_MILLISECONDS = 700
const SEND_BUTTON = '#front-ask-composer [aria-label="Send"]'
const MESSAGE_FIELD = '#front-ask-composer textarea'
const PRESSABLE_PARTS = [
  '[role=button]:not([aria-disabled=true])',
  '[role=radio]',
  '[role=switch]',
  'button:not(:disabled)',
  'input',
]
  .map(function insideStage(selector) {
    return `#front-ask-stage ${selector}`
  })
  .join(', ')

interface CursorPlace {
  x: number
  y: number
  isPressing: boolean
}

export interface PlayedTalk {
  request: string
  followUp: string
  // A part that would open over the whole page, or complain, is only shown.
  isPressed: boolean
}

// Plays one talk from the first letter to the last answer. A visitor who
// touches the player ends it there and then.
export function usePlayedExample() {
  const [step, setStep] = useState<ExampleStep>('typing')
  const [draft, setDraft] = useState('')
  const [cursor, setCursor] = useState<CursorPlace | null>(null)
  const playerRef = useRef<HTMLDivElement>(null)
  const playNumber = useRef(0)

  function stop() {
    playNumber.current = playNumber.current + 1
    setCursor(null)
  }

  function takeOver() {
    stop()
    setDraft('')
    setStep(function finishTalk(knownStep) {
      if (knownStep == 'trying') {
        return knownStep
      }

      return 'answered'
    })
  }

  function placeCursorOn(selector: string, isPressing = false) {
    const player = playerRef.current
    const target = player?.querySelector(selector)

    if (player == null || target == null) {
      return null
    }

    const playerBox = player.getBoundingClientRect()
    const targetBox = target.getBoundingClientRect()

    setCursor({
      x: targetBox.left + targetBox.width / 2 - playerBox.left,
      y: targetBox.top + targetBox.height / 2 - playerBox.top,
      isPressing,
    })

    return target
  }

  async function play({ request, followUp, isPressed }: PlayedTalk) {
    stop()

    const thisPlay = playNumber.current

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      takeOver()
      return
    }

    async function hasWaited(milliseconds: number) {
      await new Promise(function startTimer(finish) {
        setTimeout(finish, milliseconds)
      })

      return playNumber.current == thisPlay
    }

    async function hasTypedAndSent(message: string) {
      placeCursorOn(MESSAGE_FIELD)

      if ((await hasWaited(CURSOR_MILLISECONDS)) == false) {
        return false
      }

      const letters = Array.from(message)

      for (const [place] of letters.entries()) {
        setDraft(letters.slice(0, place + 1).join(''))

        if ((await hasWaited(LETTER_MILLISECONDS)) == false) {
          return false
        }
      }

      placeCursorOn(SEND_BUTTON)

      if ((await hasWaited(CURSOR_MILLISECONDS)) == false) {
        return false
      }

      placeCursorOn(SEND_BUTTON, true)
      setDraft('')

      return true
    }

    setStep('typing')
    setDraft('')

    if ((await hasTypedAndSent(request)) == false) {
      return
    }

    setStep('sent')

    for (const nextStep of ['thinking', 'running', 'added'] as const) {
      if ((await hasWaited(900)) == false) {
        return
      }

      setStep(nextStep)
    }

    if ((await hasWaited(900)) == false) {
      return
    }

    if ((await hasTypedAndSent(followUp)) == false) {
      return
    }

    setStep('asked-more')

    if ((await hasWaited(1100)) == false) {
      return
    }

    setStep('answered')

    if ((await hasWaited(1100)) == false) {
      return
    }

    // On a narrow page the part now takes the place of the talk.
    setStep('trying')

    // Pressed last, so what the part opens never covers the talk before it ends.
    if (isPressed) {
      if ((await hasWaited(300)) == false) {
        return
      }

      placeCursorOn(PRESSABLE_PARTS)

      if ((await hasWaited(CURSOR_MILLISECONDS)) == false) {
        return
      }

      const pressed = placeCursorOn(PRESSABLE_PARTS, true)

      if (pressed instanceof HTMLElement) {
        pressed.click()
      }
    }

    if ((await hasWaited(900)) == false) {
      return
    }

    setCursor(null)
  }

  useEffect(function stopWhenItLeaves() {
    return function endPlay() {
      playNumber.current = playNumber.current + 1
    }
  }, [])

  function hasReached(wantedStep: ExampleStep) {
    return EXAMPLE_STEPS.indexOf(step) >= EXAMPLE_STEPS.indexOf(wantedStep)
  }

  return { playerRef, draft, setDraft, cursor, hasReached, play, takeOver }
}

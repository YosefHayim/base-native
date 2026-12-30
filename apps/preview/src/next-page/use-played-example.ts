import { useEffect, useRef, useState } from 'react'

// How far a played request has come. Each step shows everything before it.
export const EXAMPLE_STEPS = [
  'typing',
  'sent',
  'thinking',
  'running',
  'added',
  'tried',
] as const

export type ExampleStep = (typeof EXAMPLE_STEPS)[number]

const LETTER_MILLISECONDS = 34
const CURSOR_MILLISECONDS = 700

interface CursorPlace {
  x: number
  y: number
  isPressing: boolean
}

// Plays one request from the first letter to the first press on the new part.
// A visitor who touches the player ends it there and then.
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
    setStep('tried')
  }

  function placeCursorOn(selector: string, isPressing: boolean) {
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

  async function play(request: string) {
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

    setStep('typing')
    setDraft('')
    placeCursorOn('#next-ask-composer textarea', false)

    if ((await hasWaited(CURSOR_MILLISECONDS)) == false) {
      return
    }

    const letters = Array.from(request)

    for (const [place] of letters.entries()) {
      setDraft(letters.slice(0, place + 1).join(''))

      if ((await hasWaited(LETTER_MILLISECONDS)) == false) {
        return
      }
    }

    placeCursorOn(
      '#next-ask-composer [role=button]:last-of-type, #next-ask-composer button:last-of-type',
      false,
    )

    if ((await hasWaited(CURSOR_MILLISECONDS)) == false) {
      return
    }

    setDraft('')
    setStep('sent')

    for (const nextStep of ['thinking', 'running', 'added'] as const) {
      if ((await hasWaited(900)) == false) {
        return
      }

      setStep(nextStep)
    }

    // The part is a script of its own, so it gets a moment to arrive.
    if ((await hasWaited(1200)) == false) {
      return
    }

    const pressSelector =
      '#next-ask-stage [role=button]:not([aria-disabled=true]), #next-ask-stage [role=radio], #next-ask-stage [role=switch], #next-ask-stage button:not(:disabled), #next-ask-stage input'
    placeCursorOn(pressSelector, false)

    if ((await hasWaited(CURSOR_MILLISECONDS)) == false) {
      return
    }

    const pressed = placeCursorOn(pressSelector, true)

    if (pressed instanceof HTMLElement) {
      pressed.click()
    }

    if ((await hasWaited(900)) == false) {
      return
    }

    setStep('tried')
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

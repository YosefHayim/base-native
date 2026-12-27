import { useEffect, useRef } from 'react'

import type { PlayedScreenProps, ScreenStep } from './played-screen'

export type { ScreenStep } from './played-screen'

const TRY_AGAIN_MILLISECONDS = 100
const MOST_TRIES = 60

// Without minHeight, a long screen grows past the phone and loses its button.
const wholeScreen = { display: 'flex', flex: 1, minHeight: 0 }

// Types and presses like a person, so the picture is the real screen in that
// state. Inert keeps the cursor of the reader where it is.
export function PlayedScreen({ steps, children }: PlayedScreenProps) {
  const place = useRef<HTMLDivElement>(null)
  const isPlayed = useRef(false)

  useEffect(
    function playOnce() {
      if (place.current == null || isPlayed.current) {
        return
      }

      isPlayed.current = true
      playSteps(place.current, steps)
    },
    [steps],
  )

  return (
    <div inert ref={place} style={wholeScreen}>
      {children}
    </div>
  )
}

async function playSteps(screen: HTMLElement, steps: readonly ScreenStep[]) {
  for (const step of steps) {
    await playStep(screen, step)
    await waitAMoment()
  }
}

async function playStep(screen: HTMLElement, step: ScreenStep) {
  if ('press' in step) {
    const button = await findByLabel(screen, step.press)

    button?.click()

    return
  }

  if ('leave' in step) {
    const field = await findByLabel(screen, step.leave)

    field?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))

    return
  }

  const field = await findByLabel(screen, step.typeInto)

  if (field instanceof HTMLInputElement) {
    typeWords(field, step.words)
  }
}

// A part can come later, such as the button after an answer.
async function findByLabel(screen: HTMLElement, label: string) {
  let triesLeft = MOST_TRIES

  while (triesLeft > 0) {
    const labelledParts = screen.querySelectorAll<HTMLElement>('[aria-label]')

    const foundPart = [...labelledParts].find(function hasLabel(part) {
      return part.getAttribute('aria-label') == label
    })

    if (foundPart != null) {
      return foundPart
    }

    triesLeft -= 1
    await waitAMoment()
  }

  return null
}

async function waitAMoment() {
  await new Promise(function wait(finish) {
    setTimeout(finish, TRY_AGAIN_MILLISECONDS)
  })
}

// React only notices words that go in through the setter of the browser.
function typeWords(field: HTMLInputElement, words: string) {
  const browserValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )

  browserValue?.set?.call(field, words)
  field.dispatchEvent(new Event('input', { bubbles: true }))
}

// What somebody would do with the component, one thing after the other. Every
// part is found by its spoken name or by the words on it.
export type PlayStep =
  | { wait: number }
  | { press: string }
  | { typeInto: string; words: string }
  | { pointAt: string }
  | { leave: string }
  // Turns a dial or moves a slider, one step for each time.
  | { pushSlider: number; key: SliderKey; times: number }
  // Pulls a finger over the part, through places from 0 to 1 of its size.
  | { pull: string; through: readonly FingerPlace[] }

type SliderKey = 'ArrowLeft' | 'ArrowRight'

interface FingerPlace {
  x: number
  y: number
}

const PRESSABLE_PARTS =
  'button,a,[role=button],[role=tab],[role=switch],[role=radio],[role=gridcell],[role=img],[aria-label]'

const KEY_MILLISECONDS = 55
const LETTER_MILLISECONDS = 45
const FINGER_MILLISECONDS = 16
const FINGER_MOVES_BETWEEN_PLACES = 14

export async function playSteps(
  steps: readonly PlayStep[],
  signal: AbortSignal,
) {
  for (const step of steps) {
    if (signal.aborted) {
      return
    }

    await playStep(step, signal)
  }
}

async function playStep(step: PlayStep, signal: AbortSignal) {
  if ('wait' in step) {
    await waitFor(step.wait)

    return
  }

  if ('press' in step) {
    findPart(step.press)?.click()

    return
  }

  if ('pointAt' in step) {
    const part = findPart(step.pointAt)

    part?.dispatchEvent(writePointerEvent('pointerenter'))
    part?.dispatchEvent(writePointerEvent('mouseenter'))

    return
  }

  if ('leave' in step) {
    const part = findPart(step.leave)

    part?.dispatchEvent(writePointerEvent('pointerleave'))
    part?.dispatchEvent(writePointerEvent('mouseleave'))

    return
  }

  if ('typeInto' in step) {
    await typeSlowly(step.typeInto, step.words, signal)

    return
  }

  if ('pushSlider' in step) {
    await pushSlider(step, signal)

    return
  }

  await pullFinger(step.pull, step.through, signal)
}

function findPart(name: string): HTMLElement | undefined {
  const parts = document.querySelectorAll<HTMLElement>(PRESSABLE_PARTS)

  return [...parts].find(function hasName(part) {
    const spokenName = part.getAttribute('aria-label')

    return spokenName == name || part.textContent?.trim() == name
  })
}

async function pushSlider(
  { pushSlider: sliderNumber, key, times }: PushStep,
  signal: AbortSignal,
) {
  const sliders = document.querySelectorAll('[role=slider]')
  const slider = sliders[sliderNumber]
  let pushesLeft = times

  while (pushesLeft > 0 && signal.aborted == false) {
    slider?.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    )
    pushesLeft -= 1
    await waitFor(KEY_MILLISECONDS)
  }
}

type PushStep = Extract<PlayStep, { pushSlider: number }>

async function typeSlowly(name: string, words: string, signal: AbortSignal) {
  const field = findPart(name)
  let typedWords = ''

  for (const letter of words) {
    if (signal.aborted) {
      return
    }

    typedWords += letter
    typeWords(field, typedWords)
    await waitFor(LETTER_MILLISECONDS)
  }
}

// React only notices words that go in through the setter of the browser.
function typeWords(field: HTMLElement | undefined, words: string) {
  const isTextArea = field instanceof HTMLTextAreaElement

  if (isTextArea == false && field instanceof HTMLInputElement == false) {
    return
  }

  let fieldKind: object = HTMLInputElement.prototype

  if (isTextArea) {
    fieldKind = HTMLTextAreaElement.prototype
  }

  const browserValue = Object.getOwnPropertyDescriptor(fieldKind, 'value')

  browserValue?.set?.call(field, words)
  field?.dispatchEvent(new Event('input', { bubbles: true }))
}

async function pullFinger(
  name: string,
  places: readonly FingerPlace[],
  signal: AbortSignal,
) {
  const part = findPart(name)
  const [firstPlace, ...nextPlaces] = places

  if (part == null || firstPlace == null) {
    return
  }

  const edges = part.getBoundingClientRect()
  let finger = firstPlace

  function sendFinger(eventName: string, buttons: number) {
    const fingerEvent = new MouseEvent(eventName, {
      bubbles: true,
      cancelable: true,
      button: 0,
      buttons,
      clientX: edges.left + edges.width * finger.x,
      clientY: edges.top + edges.height * finger.y,
    })

    part?.dispatchEvent(fingerEvent)
  }

  sendFinger('mousedown', 1)

  for (const place of nextPlaces) {
    const startPlace = finger
    let movesMade = 0

    while (movesMade < FINGER_MOVES_BETWEEN_PLACES && signal.aborted == false) {
      movesMade += 1

      const share = movesMade / FINGER_MOVES_BETWEEN_PLACES

      finger = {
        x: startPlace.x + (place.x - startPlace.x) * share,
        y: startPlace.y + (place.y - startPlace.y) * share,
      }
      sendFinger('mousemove', 1)
      await waitFor(FINGER_MILLISECONDS)
    }
  }

  sendFinger('mouseup', 0)
}

function writePointerEvent(eventName: string) {
  return new PointerEvent(eventName, { pointerType: 'mouse' })
}

async function waitFor(milliseconds: number) {
  await new Promise(function wait(finish) {
    setTimeout(finish, milliseconds)
  })
}

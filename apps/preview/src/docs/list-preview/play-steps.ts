// What somebody would do with the component, one thing after the other. Every
// part is found by its spoken name or by the words on it.
export type PlayStep =
  | { wait: number }
  | { press: string }
  // The first part that a selector finds, such as '[role=switch]'.
  | { pressPart: string }
  // The other button of the mouse, by the words that a part begins with.
  | { openMenuOf: string }
  // How far down the longest page of the component is read.
  | { scrollTo: number }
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
  'button,a,[role=button],[role=link],[role=menuitem],[role=tab],[role=switch],[role=radio],[role=gridcell],[role=img],[aria-label]'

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

  if ('pressPart' in step) {
    document.querySelector<HTMLElement>(`#piece ${step.pressPart}`)?.click()

    return
  }

  if ('openMenuOf' in step) {
    openMenu(step.openMenuOf)

    return
  }

  if ('scrollTo' in step) {
    findLongestPage()?.scrollTo({ top: step.scrollTo, behavior: 'smooth' })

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

function openMenu(firstWords: string) {
  const parts = document.querySelectorAll<HTMLElement>(PRESSABLE_PARTS)
  const part = [...parts].find(function beginsWithWords({ textContent }) {
    return textContent.startsWith(firstWords)
  })

  if (part == null) {
    return
  }

  const { left, top, width, height } = part.getBoundingClientRect()

  part.dispatchEvent(
    new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: left + width / 2,
      clientY: top + height / 2,
    }),
  )
}

function findLongestPage(): HTMLElement | undefined {
  const parts = [...document.querySelectorAll<HTMLElement>('#piece *')]

  return parts.find(function canScrollFar(part) {
    const hiddenHeight = part.scrollHeight - part.clientHeight

    return hiddenHeight > 40 && getComputedStyle(part).overflowY == 'auto'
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

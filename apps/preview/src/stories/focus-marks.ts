import { expect, waitFor } from 'storybook/test'

const TEXT_BOXES = [
  'textarea',
  'input[type=text]',
  'input[type=email]',
  'input[type=number]',
  'input[type=password]',
  'input[type=search]',
  'input[type=tel]',
  'input[type=url]',
  'input:not([type])',
]
const EVERYTHING_FOR_THE_KEYS = ['button', 'a[href]', '[tabindex="0"]']

// How many frames around the words can show that somebody types there.
const FRAMES_AROUND_A_FIELD = 5

// Runs after every story: a part never shows the ring of the browser itself, and
// a field answers with a mark on the shape around its words.
export async function expectOwnFocusMarks() {
  for (const part of listShownParts(EVERYTHING_FOR_THE_KEYS)) {
    part.focus({ preventScroll: true })

    expect(getComputedStyle(part).outlineStyle, describePart(part)).not.toBe(
      'auto',
    )
  }

  for (const field of listShownParts(TEXT_BOXES)) {
    await expectMarkAround(field)
  }
}

async function expectMarkAround(field: HTMLElement) {
  leaveFocusedPart()
  await waitForDrawing()

  if (field.isConnected == false) {
    return
  }

  const lookBefore = describeFrames(field)

  field.focus({ preventScroll: true })

  // Some fields go away or give the focus on as soon as they get it.
  if (document.activeElement != field) {
    return
  }

  expect(getComputedStyle(field).outlineStyle, describePart(field)).not.toBe(
    'auto',
  )

  await waitFor(function showsTheMark() {
    expect(
      describeFrames(field),
      `${describePart(field)} shows no focus`,
    ).not.toBe(lookBefore)
  })
}

function listShownParts(selectors: string[]) {
  const parts = document.querySelectorAll<HTMLElement>(selectors.join(', '))

  return [...parts].filter(function canBeUsed(part) {
    const { width, height } = part.getBoundingClientRect()
    const isBlocked = part.matches(
      ':disabled, input:read-only, textarea:read-only',
    )

    return width > 2 && height > 2 && isBlocked == false
  })
}

function leaveFocusedPart() {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur()
  }
}

function waitForDrawing() {
  return new Promise(function drawTwice(goOn) {
    requestAnimationFrame(function drawOnce() {
      requestAnimationFrame(goOn)
    })
  })
}

function describeFrames(field: HTMLElement) {
  const looks: string[] = []

  // A code field lies unseen over its digits, so a ring on it shows nothing.
  if (Number(getComputedStyle(field).opacity) > 0.1) {
    looks.push(describeLook(field))
  }

  let frame = field.parentElement

  for (let depth = 0; depth < FRAMES_AROUND_A_FIELD; depth += 1) {
    if (frame == null || frame == document.body) {
      break
    }

    looks.push(describeLook(frame))

    for (const part of frame.querySelectorAll(
      ':scope > div, :scope > * path, :scope > div > div > div',
    )) {
      looks.push(describeLook(part))
    }

    frame = frame.parentElement
  }

  return looks.join('\n')
}

function describeLook(part: Element) {
  const look = getComputedStyle(part)

  return [
    look.borderTopColor,
    look.borderBottomColor,
    look.borderBottomWidth,
    look.boxShadow,
    look.height,
    look.outlineStyle,
    look.outlineWidth,
    look.stroke,
  ].join(' ')
}

function describePart(part: HTMLElement) {
  const name = part.getAttribute('aria-label') ?? part.textContent

  return `<${part.tagName.toLowerCase()}> “${name}”`
}

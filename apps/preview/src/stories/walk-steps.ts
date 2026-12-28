import { expect, type userEvent, waitFor, within } from 'storybook/test'

export interface WalkStep {
  canvasElement: HTMLElement
  userEvent: ReturnType<typeof userEvent.setup>
}

type Role =
  | 'alert'
  | 'button'
  | 'group'
  | 'heading'
  | 'img'
  | 'radio'
  | 'searchbox'
  | 'slider'
  | 'textbox'

// A call is answered and a message is written back after a few seconds.
const LONG_WAIT = { timeout: 8000 }

function isInFront(element: HTMLElement) {
  return element.closest('[inert]') == null
}

// Screens below the top one are still there, but nobody can reach them.
export async function findInFront(
  { canvasElement }: WalkStep,
  role: Role,
  name?: string | RegExp,
) {
  return waitFor(function findIt() {
    const found = within(canvasElement)
      .getAllByRole(role, { ...(name != null && { name }) })
      .filter(isInFront)
      .at(-1)

    if (found == null) {
      throw new Error(`Nothing in front is called ${name}.`)
    }

    return found
  }, LONG_WAIT)
}

export async function pressInFront(
  step: WalkStep,
  name: string | RegExp,
  role: Role = 'button',
) {
  await step.userEvent.click(await findInFront(step, role, name))
}

// As when somebody looks at another tab, or locks the phone.
export function changePageVisibility(visibility: 'visible' | 'hidden') {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: visibility,
  })
  document.dispatchEvent(new Event('visibilitychange'))
}

export async function isGoneFromFront(
  { canvasElement }: WalkStep,
  role: Role,
  name: string | RegExp,
) {
  await waitFor(function nothingInFront() {
    const found = within(canvasElement)
      .queryAllByRole(role, { name })
      .filter(isInFront)

    expect(found).toHaveLength(0)
  }, LONG_WAIT)
}

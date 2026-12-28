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

interface OpenedFile {
  address: string
  file: Blob
}

// Every address that the browser gives to a file, and every one it gets back.
export function rememberFileAddresses() {
  const opened: OpenedFile[] = []
  const released: string[] = []

  return {
    opened,
    released,

    start() {
      const open = URL.createObjectURL
      const release = URL.revokeObjectURL

      opened.length = 0
      released.length = 0

      URL.createObjectURL = function rememberOpened(file: Blob) {
        const address = open.call(URL, file)

        opened.push({ address, file })

        return address
      }
      URL.revokeObjectURL = function rememberReleased(address) {
        released.push(address)
        release.call(URL, address)
      }

      return function giveBack() {
        URL.createObjectURL = open
        URL.revokeObjectURL = release
      }
    },
  }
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

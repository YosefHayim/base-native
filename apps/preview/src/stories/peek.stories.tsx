import type { Meta, StoryObj } from '@storybook/react-native'
import type { TextStyle } from 'react-native'
import { expect, isInaccessible, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import { Peek } from 'touchmade/peek'

import copy from '@/copy/peek.json'
import { PeekPreview } from '@/pages/peek-preview'
import { PeekShowcase } from '@/pages/peek-showcase'

const meta = {
  title: 'Peek',
  component: PeekShowcase,
} satisfies Meta<typeof PeekShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const HIDDEN_BALANCE = 'Hidden, Balance. Reveal'
const SHOWN_BALANCE = 'Balance, €12,480.50. Hide'
const HIDDEN_CODE = 'Hidden, Sign-in code. Reveal'
const HIDDEN_SALARY = 'Hidden, Salary, March 2027. Reveal'
const HIDDEN_PASSWORD = 'Hidden, Wi-Fi password. Reveal'
const LENS_WORD = '482'

// Each word is drawn once over the page, and once more inside the lens.
function countDrawnWords(canvas: PlayStep['canvas'], word: string) {
  return canvas.getAllByText(word, { exact: false }).length
}

function isHiddenName(name: string) {
  return name.startsWith('Hidden')
}

async function pressBalanceTwice({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: HIDDEN_BALANCE }))

  const shownBalance = canvas.getByRole('button', { name: SHOWN_BALANCE })

  await waitFor(function expectSharpWords() {
    const words = canvas.getAllByText(copy.showcaseBalance)[0]

    expect(words).toHaveStyle({ opacity: '1' })
  })

  await userEvent.click(shownBalance)
  await expect(
    canvas.getByRole('button', { name: HIDDEN_BALANCE }),
  ).toBeVisible()
}

async function showEverythingAtOnce({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseShowAll }),
  )

  await expect(
    canvas.queryAllByRole('button', { name: isHiddenName }),
  ).toHaveLength(0)

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseHideAll }),
  )

  await expect(
    canvas.getAllByRole('button', { name: isHiddenName }),
  ).toHaveLength(3)
}

async function peekWithMouse({ canvas, userEvent }: PlayStep) {
  const hiddenCode = canvas.getByRole('button', { name: HIDDEN_CODE })

  await userEvent.hover(hiddenCode)
  await userEvent.pointer({ target: hiddenCode, coords: { x: 20, y: 20 } })

  await waitFor(function expectLens() {
    expect(countDrawnWords(canvas, LENS_WORD)).toBe(2)
  })

  // A peek never opens the words.
  await expect(hiddenCode).toHaveAccessibleName(HIDDEN_CODE)

  await userEvent.unhover(hiddenCode)

  await waitFor(function expectNoLens() {
    expect(countDrawnWords(canvas, LENS_WORD)).toBe(1)
  })
}

async function pressAndHoldKey({ canvas, userEvent }: PlayStep) {
  const hiddenBalance = canvas.getByRole('button', { name: HIDDEN_BALANCE })

  hiddenBalance.focus()
  await userEvent.keyboard(' ')
  await expect(hiddenBalance).toHaveAccessibleName(SHOWN_BALANCE)

  await userEvent.keyboard('{Enter}')
  await expect(hiddenBalance).toHaveAccessibleName(HIDDEN_BALANCE)

  await userEvent.keyboard('{ >}')
  await expect(hiddenBalance).toHaveAccessibleName(SHOWN_BALANCE)

  await wait(500)

  await userEvent.keyboard('{/ }')
  await expect(hiddenBalance).toHaveAccessibleName(HIDDEN_BALANCE)
}

async function tapSlowlyOrPeekWithFinger({ canvas, userEvent }: PlayStep) {
  const balance = canvas.getByRole('button', { name: HIDDEN_BALANCE })
  const start = { target: balance, coords: { offsetX: 40, offsetY: 20 } }

  // The lens stays out until the finger lifts, but a long hold is no press.
  await userEvent.pointer({ ...start, keys: '[TouchA>]' })
  await wait(700)
  await userEvent.pointer({ ...start, keys: '[/TouchA]' })
  await expect(balance).toHaveAccessibleName(HIDDEN_BALANCE)

  const farther = { target: balance, coords: { offsetX: 100, offsetY: 20 } }

  await userEvent.pointer([
    { ...start, keys: '[TouchA>]' },
    { ...farther, pointerName: 'TouchA' },
    { ...farther, keys: '[/TouchA]' },
  ])
  await expect(balance).toHaveAccessibleName(HIDDEN_BALANCE)

  await userEvent.pointer({ ...start, keys: '[TouchA>]' })
  await wait(300)
  await userEvent.pointer({ ...start, keys: '[/TouchA]' })
  await expect(balance).toHaveAccessibleName(SHOWN_BALANCE)
}

async function keepSecretFromScreenReader({ canvas, userEvent }: PlayStep) {
  await expectUnreachable(canvas, copy.code)

  const code = canvas.getByRole('button', { name: HIDDEN_CODE })

  await userEvent.pointer({ target: code, coords: { x: 20, y: 20 } })
  await waitFor(function expectLens() {
    expect(countDrawnWords(canvas, LENS_WORD)).toBe(2)
  })
  await expectUnreachable(canvas, copy.code)

  await userEvent.click(code)
  await userEvent.click(code)
  await expect(code).toHaveAccessibleName(HIDDEN_CODE)
  await expectUnreachable(canvas, copy.code)
}

async function leaveApp({ canvas, userEvent }: PlayStep) {
  const password = canvas.getByText(copy.openFirstWords)

  await expect(getComputedStyle(password).opacity).toBe('1')

  await userEvent.click(canvas.getByRole('switch'))
  await expect(canvas.queryByRole('button', { name: HIDDEN_SALARY })).toBeNull()

  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: 'hidden',
  })
  document.dispatchEvent(new Event('visibilitychange'))
  Reflect.deleteProperty(document, 'visibilityState')

  // The picture in the app switcher is taken at once, so nothing may fade.
  await wait(60)
  await expect(getComputedStyle(password).opacity).toBe('0')

  // One amount is held by the app, the password by the control itself.
  await canvas.findByRole('button', { name: HIDDEN_SALARY })
  await canvas.findByRole('button', { name: HIDDEN_PASSWORD })
}

async function expectUnreachable(canvas: PlayStep['canvas'], secret: string) {
  for (const word of secret.split(' ')) {
    for (const drawnWord of canvas.getAllByText(word, { exact: false })) {
      await expect(isInaccessible(drawnWord)).toBe(true)
    }
  }
}

function wait(milliseconds: number) {
  return new Promise(function waitForTimer(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

function showPreview() {
  return <PeekPreview />
}

const SECRET = 'Kiln'

// Only the web types of an app allow a size as text. This project doesn't have
// them, so the style comes in the way a server would send it.
const SIZE_AS_TEXT: TextStyle = JSON.parse('{ "fontSize": "2rem" }')

function PeekWithSizeAsText() {
  return (
    <Peek label="Password" textStyle={SIZE_AS_TEXT}>
      {SECRET}
    </Peek>
  )
}

// The blur and the lens count with the size, and '2rem' is no number.
async function drawsTheUsualSize({ canvas }: PlayStep) {
  const words = canvas.getByText(SECRET)

  await expect(getComputedStyle(words).fontSize).toBe(`${design.bodySize}px`)
}

export const SizeAsTextIsDrawnInTheUsualSize: Story = {
  render: PeekWithSizeAsText,
  play: drawsTheUsualSize,
}

export const PressShowsAndHides: Story = {
  play: pressBalanceTwice,
}

export const AppShowsEverything: Story = {
  play: showEverythingAtOnce,
}

export const MousePeeksThroughLens: Story = {
  render: showPreview,
  play: peekWithMouse,
}

export const KeyShowsAndHoldingPeeks: Story = {
  play: pressAndHoldKey,
}

export const SlowTapShowsAndHoldingPeeks: Story = {
  play: tapSlowlyOrPeekWithFinger,
}

export const ScreenReaderNeverReachesHiddenWords: Story = {
  render: showPreview,
  play: keepSecretFromScreenReader,
}

export const LeavingTheAppHidesTheWords: Story = {
  render: showPreview,
  play: leaveApp,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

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

  await new Promise(function waitLongerThanAPress(resolve) {
    setTimeout(resolve, 500)
  })

  await userEvent.keyboard('{/ }')
  await expect(hiddenBalance).toHaveAccessibleName(HIDDEN_BALANCE)
}

function showPreview() {
  return <PeekPreview />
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

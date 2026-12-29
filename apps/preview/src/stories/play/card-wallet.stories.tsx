import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/card-wallet.json'
import { CardWalletExamples } from '@/examples/play/card-wallet-examples'
import { CardWalletShowcase } from '@/examples/play/card-wallet-showcase'

const meta = {
  title: 'Card wallet',
  component: CardWalletShowcase,
} satisfies Meta<typeof CardWalletShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const { bank, library, train } = copy.cards
const bankLabel = `${bank.name}, ${bank.kind}`
const libraryLabel = `${library.name}, ${library.kind}`
const trainLabel = `${train.name}, ${train.kind}`

const MOVE_WAIT = { timeout: 3000 }

async function takeOutAndPutBack({ canvas, userEvent }: PlayStep) {
  const libraryCard = canvas.getByRole('button', { name: libraryLabel })

  await expect(libraryCard).toHaveAttribute('aria-expanded', 'false')

  await userEvent.click(libraryCard)
  await expect(libraryCard).toHaveAttribute('aria-expanded', 'true')
  await expect(canvas.getByText(library.news)).toBeVisible()

  await userEvent.click(libraryCard)
  await expect(libraryCard).toHaveAttribute('aria-expanded', 'false')
  await expect(canvas.getByText(copy.showcaseHint)).toBeVisible()
}

async function changeCardsWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const trainCard = canvas.getByRole('button', { name: trainLabel })
  const bankCard = canvas.getByRole('button', { name: bankLabel })

  trainCard.focus()
  await userEvent.keyboard('{Enter}')
  await expect(trainCard).toHaveAttribute('aria-expanded', 'true')

  await userEvent.tab()
  await userEvent.tab()
  await userEvent.tab()
  await expect(bankCard).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  await expect(trainCard).toHaveAttribute('aria-expanded', 'false')
  await expect(bankCard).toHaveAttribute('aria-expanded', 'true')

  await waitFor(function expectBankAboveTrain() {
    const bankTop = bankCard.getBoundingClientRect().top
    const trainTop = trainCard.getBoundingClientRect().top

    expect(bankTop).toBeLessThan(trainTop - 100)
  }, MOVE_WAIT)
}

async function pullDown({ canvas, userEvent }: PlayStep) {
  const bankCard = canvas.getByRole('button', { name: bankLabel })

  await userEvent.click(bankCard)
  await expect(canvas.getByText(bank.news)).toBeVisible()

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: bankCard, coords: { x: 100, y: 100 } },
    { target: bankCard, coords: { x: 100, y: 120 } },
    { target: bankCard, coords: { x: 100, y: 190 } },
    { keys: '[/MouseLeft]', target: bankCard, coords: { x: 100, y: 190 } },
  ])

  await expect(canvas.getByText(copy.showcaseHint)).toBeVisible()
  await expect(bankCard).toHaveAttribute('aria-expanded', 'false')
}

async function pressTheStack({ canvas, userEvent }: PlayStep) {
  const [openWallet] = canvas.getAllByRole('list')
  const [openCard] = canvas.getAllByRole('button', { name: libraryLabel })

  if (openWallet == null || openCard == null) {
    throw new Error('The preview shows no wallet with a card out.')
  }

  openWallet.scrollIntoView({ block: 'center' })
  await expect(openCard).toHaveAttribute('aria-expanded', 'true')

  const place = openWallet.getBoundingClientRect()
  const pocket = document.elementFromPoint(place.left + 40, place.bottom - 30)

  if (pocket == null) {
    throw new Error('The pocket is out of sight.')
  }

  await userEvent.click(pocket)
  await expect(openCard).toHaveAttribute('aria-expanded', 'false')
}

function showPreview() {
  return <CardWalletExamples />
}

export const TakenOutAndPutBack: Story = {
  play: takeOutAndPutBack,
}

export const ChangedWithTheKeyboard: Story = {
  play: changeCardsWithTheKeyboard,
}

export const PulledDown: Story = {
  play: pullDown,
}

export const StackPressed: Story = {
  render: showPreview,
  play: pressTheStack,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/envelope.json'
import { EnvelopeExamples } from '@/examples/play/envelope-examples'
import { EnvelopeShowcase } from '@/examples/play/envelope-showcase'

const meta = {
  title: 'Envelope',
  component: EnvelopeShowcase,
} satisfies Meta<typeof EnvelopeShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const OPENING_LIMIT = { timeout: 5000 }

function isUnderTheFinger(button: HTMLElement) {
  const place = button.getBoundingClientRect()
  const middleX = place.left + place.width / 2
  const middleY = place.top + place.height / 2
  const touchedElement = document.elementFromPoint(middleX, middleY)

  return button.contains(touchedElement)
}

async function answerInvitation({ canvas, userEvent }: PlayStep) {
  const sealedEnvelope = canvas.getByRole('button', { name: copy.showcaseOpen })

  sealedEnvelope.scrollIntoView({ block: 'center' })

  await expect(isUnderTheFinger(sealedEnvelope)).toBe(true)
  await expect(
    canvas.queryByRole('button', { name: copy.showcaseYes }),
  ).toBeNull()

  await userEvent.click(sealedEnvelope)

  const yesButton = canvas.getByRole('button', { name: copy.showcaseYes })

  await waitFor(function expectLetterInFront() {
    expect(isUnderTheFinger(yesButton)).toBe(true)
  }, OPENING_LIMIT)

  await userEvent.click(yesButton)
  await expect(canvas.getByText(copy.showcaseYesAnswer)).toBeVisible()

  const closeButton = canvas.getByRole('button', { name: copy.showcaseClose })

  await expect(isUnderTheFinger(closeButton)).toBe(true)
}

async function openAndCloseByKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: copy.showcaseOpen }).focus()
  await userEvent.keyboard('{Enter}')

  const closeButton = canvas.getByRole('button', { name: copy.showcaseClose })

  await expect(closeButton).toHaveFocus()
  await expect(closeButton).toHaveAttribute('aria-expanded', 'true')

  await userEvent.tab()
  await expect(
    canvas.getByRole('button', { name: copy.showcaseYes }),
  ).toHaveFocus()

  await userEvent.tab({ shift: true })
  await userEvent.keyboard('{Enter}')
  await expect(
    canvas.getByRole('button', { name: copy.showcaseOpen }),
  ).toHaveAttribute('aria-expanded', 'false')
  await expect(
    canvas.queryByRole('button', { name: copy.showcaseYes }),
  ).toBeNull()
}

async function openFromTheApp({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.appOpen }))
  await expect(
    canvas.getByRole('button', { name: copy.appClose }),
  ).toBeVisible()

  const [closeButton] = canvas.getAllByRole('button', { name: 'Put it back' })

  if (closeButton == null) {
    throw new Error('The open voucher has no button to close it')
  }

  await userEvent.click(closeButton)
  await expect(canvas.getByRole('button', { name: copy.appOpen })).toBeVisible()
}

function showPreview() {
  return <EnvelopeExamples />
}

export const AnsweredInvitation: Story = {
  play: answerInvitation,
}

export const OpenedAndClosedByKeyboard: Story = {
  play: openAndCloseByKeyboard,
}

export const OpenedByTheApp: Story = {
  render: showPreview,
  play: openFromTheApp,
}

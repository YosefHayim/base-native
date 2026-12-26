import type { Meta, StoryObj } from '@storybook/react-native'
import { InlineCta } from 'base-native/inline-cta'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/inline-cta.json'

function ActionsStory() {
  return (
    <InlineCta
      layout="actions"
      primaryLabel={copy.actionsPrimary}
      secondaryLabel={copy.actionsSecondary}
      description={copy.actionsSupporting}
      title={copy.actionsTitle}
    />
  )
}

function ImageStory() {
  return (
    <InlineCta
      imageLabel={copy.imageLabel}
      layout="image"
      primaryLabel={copy.imagePrimary}
      description={copy.imageSupporting}
      title={copy.imageTitle}
    />
  )
}

function EmailStory() {
  return (
    <InlineCta
      confirmation={copy.emailConfirmation}
      fieldLabel={copy.emailLabel}
      layout="email"
      placeholder={copy.emailPlaceholder}
      submitLabel={copy.emailSubmit}
      description={copy.emailSupporting}
      title={copy.emailTitle}
    />
  )
}

function ChangePlanStory() {
  return (
    <InlineCta
      layout="changePlan"
      planName={copy.changePlanName}
      primaryLabel={copy.changePlanPrimary}
      title={copy.changePlanTitle}
    />
  )
}

function UpgradeStory() {
  return (
    <InlineCta
      layout="upgrade"
      priceLine={copy.upgradePrice}
      primaryLabel={copy.upgradePrimary}
      title={copy.upgradeTitle}
    />
  )
}

function PaymentStory() {
  return (
    <InlineCta
      cardLine={copy.paymentCard}
      layout="payment"
      primaryLabel={copy.paymentPrimary}
      title={copy.paymentTitle}
    />
  )
}

function ReceiptStory() {
  return (
    <InlineCta
      fileName={copy.receiptFile}
      layout="receipt"
      primaryLabel={copy.receiptPrimary}
      title={copy.receiptTitle}
    />
  )
}

const meta = {
  title: 'Inline call to action',
  component: ActionsStory,
} satisfies Meta<typeof ActionsStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function sendTheNote({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', { name: copy.emailLabel })
  const submit = canvas.getByRole('button', { name: copy.emailSubmit })

  await userEvent.type(field, copy.emailSample)

  await expect(field).toHaveValue(copy.emailSample)

  await userEvent.click(submit)

  await waitFor(async function showConfirmation() {
    const confirmation = canvas.getByText(copy.emailConfirmation)

    await expect(confirmation).toBeVisible()
  })
}

export const Actions: Story = {}

export const Image: Story = {
  render: ImageStory,
}

export const Email: Story = {
  render: EmailStory,
  play: sendTheNote,
}

export const ChangePlan: Story = {
  render: ChangePlanStory,
}

export const Upgrade: Story = {
  render: UpgradeStory,
}

export const Payment: Story = {
  render: PaymentStory,
}

export const Receipt: Story = {
  render: ReceiptStory,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/coupon-field.json'
import { CouponFieldPreview } from '@/pages/coupon-field-preview'
import { CouponFieldShowcase } from '@/pages/coupon-field-showcase'

const meta = {
  title: 'Coupon field',
  component: CouponFieldShowcase,
} satisfies Meta<typeof CouponFieldShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const ANSWER_TIME = { timeout: 4000 }

async function tryAnEndedCode({ canvas, userEvent }: PlayStep) {
  const codeField = canvas.getByLabelText(copy.sampleLabel)

  await userEvent.type(codeField, `${copy.endedCode}{Enter}`)
  await expect(
    await canvas.findByText(copy.endedNote, {}, ANSWER_TIME),
  ).toBeVisible()

  await userEvent.type(codeField, 'X')
  await expect(canvas.queryByText(copy.endedNote)).toBeNull()
}

async function applyAndRemove({ canvas, userEvent }: PlayStep) {
  // Typed carelessly, as people do.
  await userEvent.type(canvas.getByLabelText(copy.sampleLabel), ' clay15 ')
  await userEvent.click(canvas.getByRole('button', { name: 'Apply' }))

  await expect(
    await canvas.findByText('You save $19.80', {}, ANSWER_TIME),
  ).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: `Remove ${copy.workingCode}` }),
  )

  await expect(await canvas.findByLabelText(copy.sampleLabel)).toHaveValue(
    copy.workingCode,
  )
}

async function findApplyInsideTheField({ canvas }: PlayStep) {
  const codeField = canvas.getByLabelText(copy.sampleLabel)
  const apply = canvas.getByRole('button', { name: 'Apply' })
  const frame = codeField.parentElement

  if (frame == null) {
    throw new Error('The field has no frame')
  }

  const frameEnd = frame.getBoundingClientRect().right
  const applyEnd = apply.getBoundingClientRect().right

  await expect(applyEnd).toBeLessThan(frameEnd)
}

async function openTheQuietLine({ canvas, userEvent }: PlayStep) {
  const [quietLine] = canvas.getAllByRole('button', { name: 'Add a coupon' })

  if (quietLine == null) {
    throw new Error('No closed coupon field')
  }

  await userEvent.click(quietLine)
  await expect(document.activeElement).toHaveAttribute(
    'aria-label',
    copy.sampleLabel,
  )
}

function showPreview() {
  return <CouponFieldPreview />
}

function showOnANarrowPhone() {
  return (
    <View style={looks.narrowPhone}>
      <CouponFieldShowcase />
    </View>
  )
}

export const EndedCode: Story = {
  play: tryAnEndedCode,
}

export const AppliedAndRemoved: Story = {
  play: applyAndRemove,
}

export const NarrowPhone: Story = {
  render: showOnANarrowPhone,
  play: findApplyInsideTheField,
}

export const OpenedByHand: Story = {
  render: showPreview,
  play: openTheQuietLine,
}

const looks = StyleSheet.create({
  narrowPhone: {
    width: 320,
    paddingHorizontal: 16,
  },
})

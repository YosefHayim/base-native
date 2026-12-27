import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { CouponField } from 'base-native/coupon-field'
import { ScreenField } from 'base-native/screen-field'
import { useState } from 'react'
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'

import copy from '@/copy/coupon-field.json'
import { CouponFieldPreview } from '@/pages/coupon-field-preview'
import { checkPotteryCode } from '@/pages/coupon-field-shop'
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

  // The preview also has fields that are open from the start.
  await expect(document.activeElement).toBe(document.body)

  await userEvent.click(quietLine)
  await expect(document.activeElement).toHaveAttribute(
    'aria-label',
    copy.sampleLabel,
  )
}

async function readTheProblemOnTheTicket({ canvas }: PlayStep) {
  await expect(canvas.getAllByText(copy.smallCartNote)[0]).toBeVisible()
  await expect(canvas.queryByText('You save $19.80')).toBeNull()
  await expect(
    canvas.getByRole('button', { name: `Remove ${copy.workingCode}` }),
  ).toBeVisible()
}

function showACouponThatStoppedWorking() {
  return (
    <CouponField
      currency="USD"
      defaultValue={{ code: copy.workingCode, savings: 1980 }}
      error={copy.smallCartNote}
      locale={copy.locale}
      onCheck={checkPotteryCode}
    />
  )
}

// VoiceOver hears nothing of a live region, so an iPhone is told with words.
async function listenOnAnIphone({ canvas, userEvent }: PlayStep) {
  const announce = spyOn(AccessibilityInfo, 'announceForAccessibility')

  Platform.OS = 'ios'

  try {
    await userEvent.click(canvas.getByRole('button', { name: 'Check' }))
    await waitFor(async function hearProblem() {
      await expect(announce).toHaveBeenCalledWith(copy.endedNote)
    })

    await userEvent.type(canvas.getByLabelText(copy.sampleLabel), 'abc')
    await wait(SPOKEN_AGAIN_TIME)
    await expect(announce).toHaveBeenCalledTimes(1)
  } finally {
    Platform.OS = 'web'
    announce.mockRestore()
  }
}

const SPOKEN_AGAIN_TIME = 1200

function wait(milliseconds: number) {
  return new Promise(function startWaiting(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

function FieldWithAProblem() {
  const [typedCode, setTypedCode] = useState('')
  const [problem, setProblem] = useState<string | null>(null)

  return (
    <View>
      <ScreenField
        label={copy.sampleLabel}
        problem={problem}
        value={typedCode}
        onChangeText={setTypedCode}
      />
      <Button
        label="Check"
        onPress={function showProblem() {
          setProblem(copy.endedNote)
        }}
      />
    </View>
  )
}

function showFieldWithAProblem() {
  return <FieldWithAProblem />
}

export const StoppedWorking: Story = {
  render: showACouponThatStoppedWorking,
  play: readTheProblemOnTheTicket,
}

export const SpokenOnAnIphone: Story = {
  render: showFieldWithAProblem,
  play: listenOnAnIphone,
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

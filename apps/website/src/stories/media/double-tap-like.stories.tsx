import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/double-tap-like.json'
import { DoubleTapLikeShowcase } from '@/examples/media/double-tap-like-showcase'

const meta = {
  title: 'Double tap like',
  component: DoubleTapLikeShowcase,
} satisfies Meta<typeof DoubleTapLikeShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const FIRST_FACT = copy.showcase.facts[0]?.words ?? ''

async function likeWithTwoTaps({ canvas, userEvent }: PlayStep) {
  const picture = canvas.getByRole('button', { name: copy.sampleLabel })

  await userEvent.dblClick(picture)
  await expect(canvas.getByRole('button', { name: 'Unlike' })).toBeVisible()

  // More taps bring hearts, never a second like and never the open picture.
  await userEvent.dblClick(picture)
  await expect(canvas.getByRole('button', { name: 'Unlike' })).toBeVisible()
  await expect(canvas.queryByText(FIRST_FACT)).toBeNull()
}

async function openWithOneTap({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.sampleLabel }))

  await waitFor(function seeFacts() {
    return expect(canvas.getByText(FIRST_FACT)).toBeVisible()
  })
  await expect(canvas.getByRole('button', { name: 'Like' })).toBeVisible()
}

async function likeWithoutTheGesture({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Like' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Unlike' }))
  await expect(canvas.getByRole('button', { name: 'Like' })).toBeVisible()
}

async function openWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: copy.sampleLabel }).focus()

  await userEvent.keyboard('{Enter}')
  await expect(canvas.getByText(FIRST_FACT)).toBeVisible()
}

export const TwoTapsLike: Story = {
  play: likeWithTwoTaps,
}

export const OneTapOpens: Story = {
  play: openWithOneTap,
}

export const ButtonLikesAndTakesItBack: Story = {
  play: likeWithoutTheGesture,
}

export const KeyboardOpens: Story = {
  play: openWithTheKeyboard,
}

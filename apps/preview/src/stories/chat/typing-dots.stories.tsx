import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { TypingDots } from 'touchmade/typing-dots'

import copy from '@/copy/typing-dots.json'
import { TypingDotsExamples } from '@/examples/chat/typing-dots-examples'
import { TypingDotsShowcase } from '@/examples/chat/typing-dots-showcase'
import { waitForTwoFrames } from '@/stories/steps/wait'

const meta = {
  title: 'Typing dots',
  component: TypingDotsShowcase,
} satisfies Meta<typeof TypingDotsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function askAndWait({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Who brings the coffee?' }),
  )

  await expect(
    await canvas.findByRole('img', { name: 'Daan is writing' }),
  ).toBeInTheDocument()

  await waitFor(
    function secondAnswerIsThere() {
      return expect(canvas.getByText('And I have the grinder')).toBeVisible()
    },
    { timeout: 9000 },
  )

  await expect(canvas.queryByRole('img', { name: 'Noa is writing' })).toBeNull()
}

async function stopWriting({ canvas, userEvent }: PlayStep) {
  const message = canvas.getByText(copy.foldMessage)
  const placeBefore = message.getBoundingClientRect().bottom

  await userEvent.click(canvas.getByText(copy.foldNoa))

  await waitFor(function roomIsGivenBack() {
    return expect(message.getBoundingClientRect().bottom).toBeGreaterThan(
      placeBefore + 20,
    )
  })
}

function showPreview() {
  return <TypingDotsExamples />
}

const DAAN = [{ name: 'Daan' }]

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
  },
})

function CenteredDots() {
  return (
    <View style={styles.center}>
      <View>
        <TypingDots people={DAAN} />
      </View>
    </View>
  )
}

async function keepsItsWidth({ canvas }: PlayStep) {
  const dots = await canvas.findByRole('img', { name: 'Daan is writing' })
  const fold = dots.parentElement?.parentElement
  const dotsWidth = dots.getBoundingClientRect().width

  expect(dotsWidth).toBeGreaterThan(0)

  // The dots measure themselves one frame after they are drawn.
  await waitForTwoFrames()

  expect(fold?.getBoundingClientRect().width).toBeCloseTo(dotsWidth, 0)
}

export const CenteredDotsKeepTheirWidth: Story = {
  render: CenteredDots,
  play: keepsItsWidth,
}

export const FriendsAnswer: Story = {
  play: askAndWait,
}

export const FoldsAway: Story = {
  render: showPreview,
  play: stopWriting,
}

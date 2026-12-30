import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { LoadingCover } from 'touchmade/loading-cover'

import copy from '@/copy/loading-cover.json'
import { LoadingCoverExamples } from '@/examples/feedback/loading-cover-examples'
import { LoadingCoverShowcase } from '@/examples/feedback/loading-cover-showcase'

const meta = {
  title: 'Loading cover',
  component: LoadingCoverShowcase,
} satisfies Meta<typeof LoadingCoverShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const ANSWER_TIME = { timeout: 5000 }

function showPreview() {
  return <LoadingCoverExamples />
}

async function changeFlight({ canvas, canvasElement, userEvent }: PlayStep) {
  const heightBefore = canvasElement.offsetHeight
  const takeEvening = canvas.getByRole('button', {
    name: copy.showcaseTakeEvening,
  })

  await userEvent.click(takeEvening)

  // The button is still seen, but nobody can use it, and the size stays.
  await expect(canvas.queryByRole('button')).toBeNull()
  await expect(takeEvening.closest('[inert]')).not.toBeNull()

  const [cover] = await canvas.findAllByText(copy.showcaseBusy)

  await expect(cover).toBeInTheDocument()
  await expect(canvasElement.offsetHeight).toBe(heightBefore)

  await expect(
    await canvas.findByText(copy.showcaseEveningLeaves, {}, ANSWER_TIME),
  ).toBeVisible()

  const goBack = await canvas.findByRole('button', {
    name: copy.showcaseTakeMorning,
  })

  await waitFor(async function hasFocusAgain() {
    await expect(goBack).toHaveFocus()
  })
  await expect(canvas.queryByText(copy.showcaseBusy)).toBeNull()
}

async function answerFast({ canvas, userEvent }: PlayStep) {
  const [, fastRefresh] = canvas.getAllByRole('button', {
    name: copy.sampleRefresh,
  })

  if (fastRefresh == null) {
    throw new Error('The fast card is missing')
  }

  await userEvent.click(fastRefresh)
  await expect(await canvas.findByText(copy.sampleNewAmount)).toBeVisible()
  await expect(canvas.queryByText(copy.sampleLabel)).toBeNull()
}

const PLACE_HEIGHT = 400

const styles = StyleSheet.create({
  highPlace: {
    height: PLACE_HEIGHT,
  },
})

function CoversWithAndWithoutHeight() {
  return (
    <View>
      <LoadingCover busy={false} label="Loading">
        <Text>As high as these words</Text>
      </LoadingCover>
      <LoadingCover busy={false} label="Loading" style={styles.highPlace}>
        <Text>In a high place</Text>
      </LoadingCover>
    </View>
  )
}

// A browser never stretches it, a phone does, so the wish itself is checked.
async function growsOnlyInAPlaceWithAHeight({ canvas }: PlayStep) {
  const lowContent = canvas.getByText('As high as these words').parentElement
  const highContent = canvas.getByText('In a high place').parentElement

  await expect(lowContent).toHaveStyle({ flexGrow: 0 })
  await expect(highContent?.offsetHeight).toBe(PLACE_HEIGHT)
}

export const AsHighAsItsContent: Story = {
  render: CoversWithAndWithoutHeight,
  play: growsOnlyInAPlaceWithAHeight,
}

export const SlowWorkIsCoveredAndGivesTheFocusBack: Story = {
  play: changeFlight,
}

export const FastAnswerNeverShowsTheCover: Story = {
  render: showPreview,
  play: answerFast,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { MatchScore } from 'touchmade/match-score'

import copy from '@/copy/match-score.json'
import {
  liveMatch,
  penaltiesMatch,
  postponedMatch,
  quartersMatch,
  setsMatch,
} from '@/examples/play/match-score-example'
import { MatchScoreExamples } from '@/examples/play/match-score-examples'
import { MatchScoreShowcase } from '@/examples/play/match-score-showcase'

const meta = {
  title: 'Match score',
  component: MatchScoreShowcase,
} satisfies Meta<typeof MatchScoreShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function scoreAndEnd({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.homeGoal }))
  await expect(
    canvas.getByLabelText("Harbor City 2, Kestrels 1, 67', Live"),
  ).toBeVisible()
  // Said to a screen reader, once, as soon as the score changes.
  await expect(canvas.getByText('Harbor City 2, Kestrels 1')).toHaveAttribute(
    'aria-live',
    'polite',
  )

  await userEvent.click(canvas.getByRole('button', { name: copy.endMatch }))
  await expect(
    canvas.getByLabelText(
      'Harbor City 2, Kestrels 1, Finished, Harbor City won',
    ),
  ).toBeVisible()
}

async function correctTheScore({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.awayGoal }))
  await userEvent.click(canvas.getByRole('button', { name: copy.takeBack }))
  await expect(
    canvas.getByLabelText("Harbor City 1, Kestrels 1, 67', Live"),
  ).toBeVisible()
}

async function homeIsAtTheRight({ canvas }: PlayStep) {
  const home = canvas.getByText('Harbor City').getBoundingClientRect()
  const away = canvas.getByText('Kestrels').getBoundingClientRect()

  await expect(home.left).toBeGreaterThan(away.left)
}

async function staysInside({ canvas }: PlayStep) {
  await waitFor(async function isMeasured() {
    for (const score of canvas.getAllByRole('img')) {
      await expect(score.scrollWidth).toBeLessThanOrEqual(score.clientWidth)
    }
  })
}

async function saysEveryState({ canvas }: PlayStep) {
  await expect(canvas.getByText('4–3 on penalties')).toBeVisible()
  await expect(canvas.getByText('Last known score')).toBeVisible()
  await expect(
    canvas.getByLabelText(/^Kestrels against To be decided/),
  ).toBeVisible()
}

const matches = [
  liveMatch,
  penaltiesMatch,
  setsMatch,
  quartersMatch,
  postponedMatch,
]

function showPreview() {
  return <MatchScoreExamples />
}

function showOnANarrowPhone() {
  return (
    <View style={styles.narrowPhone}>
      {matches.map(function drawBothWays(match) {
        return (
          <View key={match.id} style={styles.bothWays}>
            <MatchScore entrance="none" match={match} />
            <MatchScore entrance="none" layout="row" match={match} />
          </View>
        )
      })}
    </View>
  )
}

function showFromTheRight() {
  return (
    <DirectionProvider direction="rtl">
      <MatchScoreShowcase />
    </DirectionProvider>
  )
}

export const ScoreAndEnd: Story = { play: scoreAndEnd }

export const CorrectTheScore: Story = { play: correctTheScore }

export const NarrowPhone: Story = {
  render: showOnANarrowPhone,
  play: staysInside,
}

export const RightToLeft: Story = {
  render: showFromTheRight,
  play: homeIsAtTheRight,
}

export const EveryState: Story = {
  render: showPreview,
  play: saysEveryState,
}

const styles = StyleSheet.create({
  narrowPhone: {
    width: 288,
    gap: 12,
  },
  bothWays: {
    gap: 12,
  },
})

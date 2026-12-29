import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import { TournamentBracketExamples } from '@/examples/play/tournament-bracket-examples'
import { TournamentBracketShowcase } from '@/examples/play/tournament-bracket-showcase'

const meta = {
  title: 'Tournament bracket',
  component: TournamentBracketShowcase,
  render: showOnAPhone,
} satisfies Meta<typeof TournamentBracketShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function winnersGoOn({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    await canvas.findByRole('button', { name: /^Harbor City against/ }),
  )
  await userEvent.click(
    canvas.getByRole('button', { name: /^Night Owls against/ }),
  )
  await expect(
    canvas.getByRole('button', {
      name: 'Night Owls 1, North Pier 3, Finished, North Pier won',
    }),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('tab', { name: 'Semi-finals' }))
  await expect(
    await canvas.findByRole('button', {
      name: /^Harbor City against North Pier/,
    }),
  ).toBeVisible()
}

async function waitsForBothTeams({ canvas, userEvent }: PlayStep) {
  await userEvent.click(await canvas.findByRole('tab', { name: 'Semi-finals' }))

  const semiFinal = canvas.getByRole('button', {
    name: 'HAR or TRA against OWL or PIE, Time not set',
  })

  await userEvent.click(semiFinal)
  await expect(semiFinal).toBeVisible()
}

async function onlyTheOpenRoundIsHeard({ canvas }: PlayStep) {
  await waitFor(async function isMeasured() {
    await expect(canvas.getAllByRole('list')).toHaveLength(1)
  })
  await expect(
    canvas.getByRole('list', { name: 'Quarter-finals' }),
  ).toBeVisible()
}

async function closesUpTheNextRound({ canvas, userEvent }: PlayStep) {
  await userEvent.click(await canvas.findByRole('tab', { name: 'Semi-finals' }))

  await waitFor(async function isPacked() {
    const [upper, lower] = canvas.getAllByRole('button', { name: / or / })
    const upperBox = upper?.getBoundingClientRect()
    const lowerBox = lower?.getBoundingClientRect()
    const space = (lowerBox?.top ?? 0) - (upperBox?.bottom ?? 0)

    await expect(space).toBeGreaterThan(0)
    await expect(space).toBeLessThan(24)
  })
}

async function namesTheOnesWithoutAGame({ canvas }: PlayStep) {
  await expect(
    await canvas.findAllByRole('img', {
      name: 'Harbor City, Goes on without a game',
    }),
  ).toHaveLength(1)
  await expect(canvas.getByText('No matches yet')).toBeVisible()
  await waitFor(async function isMeasured() {
    await expect(canvas.getByLabelText(/^Third place, /)).toBeVisible()
  })
}

function showOnAPhone() {
  return (
    <View style={looks.phone}>
      <TournamentBracketShowcase />
    </View>
  )
}

function showFromTheRight() {
  return (
    <DirectionProvider direction="rtl">
      <View style={looks.phone}>
        <TournamentBracketShowcase />
      </View>
    </DirectionProvider>
  )
}

function showPreview() {
  return <TournamentBracketExamples />
}

export const WinnersGoOn: Story = { play: winnersGoOn }

export const WaitsForBothTeams: Story = { play: waitsForBothTeams }

export const OnlyTheOpenRoundIsHeard: Story = { play: onlyTheOpenRoundIsHeard }

export const ClosesUpTheNextRound: Story = { play: closesUpTheNextRound }

export const RightToLeft: Story = {
  render: showFromTheRight,
  play: winnersGoOn,
}

export const EveryState: Story = {
  render: showPreview,
  play: namesTheOnesWithoutAGame,
}

const looks = StyleSheet.create({
  phone: {
    width: 375,
  },
})

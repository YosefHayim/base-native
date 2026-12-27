import type { Meta, StoryObj } from '@storybook/react-native'
import { WelcomeScreen } from 'base-native/welcome-screen'
import { StyleSheet, View } from 'react-native'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/welcome-screen.json'
import { welcomePages } from '@/docs/welcome-pictures-example'

const meta = {
  title: 'Welcome screen',
  component: WelcomeScreen,
  args: {
    pages: welcomePages,
    onStart: fn(),
    onSignIn: fn(),
  },
  // The pages need a height to share, as a phone gives them.
  render: function showOnPhone(args) {
    return (
      <View style={looks.phone}>
        <WelcomeScreen {...args} />
      </View>
    )
  },
} satisfies Meta<typeof WelcomeScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function startFromTheFirstPage({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.getByText(copy.boardTitle)).toBeVisible()
  await expect(canvas.getByLabelText('Page 1 of 3')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Get started' }))
  await expect(args.onStart).toHaveBeenCalledTimes(1)

  await userEvent.click(
    canvas.getByRole('button', { name: 'I already have an account' }),
  )
  await expect(args.onSignIn).toHaveBeenCalledTimes(1)
}

async function turnWithAPress({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText(copy.boardTitle))
  await expect(await canvas.findByLabelText('Page 2 of 3')).toBeVisible()

  await userEvent.keyboard('{ArrowLeft}')
  await expect(await canvas.findByLabelText('Page 1 of 3')).toBeVisible()
}

async function pullBack({ canvas, userEvent }: PlayStep) {
  const boardTitle = canvas.getByText(copy.boardTitle)

  await userEvent.click(boardTitle)
  await canvas.findByLabelText('Page 2 of 3')

  const peopleTitle = canvas.getByText(copy.peopleTitle)

  await userEvent.pointer([
    {
      keys: '[MouseLeft>]',
      target: peopleTitle,
      coords: { clientX: 60, pageX: 60 },
    },
    {
      keys: '[/MouseLeft]',
      target: peopleTitle,
      coords: { clientX: 220, pageX: 220 },
    },
  ])
  await expect(await canvas.findByLabelText('Page 1 of 3')).toBeVisible()
}

async function seeNothingToTurn({ canvas }: PlayStep) {
  await expect(canvas.queryByLabelText('Page 1 of 1')).toBeNull()
  await expect(
    canvas.queryByRole('button', { name: 'I already have an account' }),
  ).toBeNull()
}

export const ThreePages: Story = {
  play: startFromTheFirstPage,
}

export const TurningPages: Story = {
  play: turnWithAPress,
}

export const PullingBack: Story = {
  play: pullBack,
}

export const OnePage: Story = {
  render: function showOnePage({ onStart }) {
    return (
      <View style={looks.phone}>
        <WelcomeScreen pages={welcomePages.slice(0, 1)} onStart={onStart} />
      </View>
    )
  },
  play: seeNothingToTurn,
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
})

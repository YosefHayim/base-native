import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, spyOn, waitFor } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { WelcomeScreen } from 'touchmade/welcome-screen'

import copy from '@/copy/welcome-screen.json'
import { welcomePages } from '@/docs/welcome-pictures-example'

const PHONE_WIDTH = 390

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

const stillDesign = createDesign({ motion: { speed: 'off' } })

// Before its first measure, a page is as wide as the whole window.
async function waitForPagesBesideEachOther(canvas: PlayStep['canvas']) {
  const firstTitle = canvas.getByText(copy.boardTitle)
  const nextTitle = canvas.getByText(copy.peopleTitle)

  await waitFor(function expectOnePhoneApart() {
    const firstLeft = firstTitle.getBoundingClientRect().left
    const nextLeft = nextTitle.getBoundingClientRect().left

    expect(nextLeft - firstLeft).toBeLessThan(1.5 * PHONE_WIDTH)
  })
}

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
  await waitForPagesBesideEachOther(canvas)
  await userEvent.click(canvas.getByText(copy.boardTitle))
  await expect(await canvas.findByLabelText('Page 2 of 3')).toBeVisible()

  await userEvent.keyboard('{ArrowLeft}')
  await expect(await canvas.findByLabelText('Page 1 of 3')).toBeVisible()
}

async function pullBack({ canvas, userEvent }: PlayStep) {
  await waitForPagesBesideEachOther(canvas)
  await userEvent.click(canvas.getByText(copy.boardTitle))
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

// Another screen in front takes all the room, and the welcome has none left.
async function hideAndComeBack({ canvas, canvasElement, userEvent }: PlayStep) {
  const reportProblem = spyOn(console, 'error')

  await waitForPagesBesideEachOther(canvas)
  await userEvent.click(canvas.getByText(copy.boardTitle))
  await waitForTheSlide(canvas.getByText(copy.peopleTitle))

  // A browser reports a slide once more, a moment after its end.
  canvasElement.style.display = 'none'
  await waitForNextLayout()

  canvasElement.style.display = ''
  await waitForNextLayout()

  await expect(reportProblem).not.toHaveBeenCalled()
  await expect(canvas.getByLabelText('Page 2 of 3')).toBeVisible()
  await expect(readOpacity(canvas.getByText(copy.peopleTitle))).toBe(1)
}

// The words fade together with everything around them.
function readOpacity(words: HTMLElement) {
  let opacity = 1
  let part: HTMLElement | null = words

  while (part != null) {
    opacity = opacity * Number(getComputedStyle(part).opacity)
    part = part.parentElement
  }

  return opacity
}

// The next page comes in from the side until it stands still.
async function waitForTheSlide(title: HTMLElement) {
  let lastPlace = title.getBoundingClientRect().left
  let hasMoved = false
  let isStill = false

  while (hasMoved == false || isStill == false) {
    await waitForNextFrame()

    const place = title.getBoundingClientRect().left

    isStill = place == lastPlace
    hasMoved = hasMoved || isStill == false
    lastPlace = place
  }
}

function waitForNextFrame() {
  return new Promise(function afterThisFrame(finish) {
    requestAnimationFrame(finish)
  })
}

async function waitForNextLayout() {
  await new Promise(function wait(finish) {
    setTimeout(finish, 200)
  })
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

export const HiddenForAWhile: Story = {
  play: hideAndComeBack,
}

// A page that is there at once must not wait for its words.
export const WithLessMotion: Story = {
  decorators: [
    function withoutMotion(ShowStory) {
      return (
        <DesignProvider design={stillDesign}>
          <ShowStory />
        </DesignProvider>
      )
    },
  ],
  async play({ canvas }) {
    await expect(canvas.getByText(copy.peopleTitle)).toBeVisible()
  },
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
    width: PHONE_WIDTH,
    height: 760,
  },
})

import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { type Direction, DirectionProvider } from 'base-native/direction'
import {
  SocialButton,
  type SocialButtonStatus,
} from 'base-native/social-button'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor, within } from 'storybook/test'

import copy from '@/copy/social-button.json'
import { SocialButtonPreview } from '@/pages/social-button-preview'
import { SocialButtonShowcase } from '@/pages/social-button-showcase'

const meta = {
  title: 'Social button',
  component: SocialButtonPreview,
} satisfies Meta<typeof SocialButtonPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function signInWithGoogle({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseGoogle }),
  )
  await canvas.findByRole('button', {
    name: `${copy.showcaseGoogle}, ${copy.showcaseOpeningGoogle}`,
  })
  await expect(
    canvas.getByRole('button', { name: copy.showcaseApple }),
  ).toBeDisabled()
  await canvas.findByText('Signed in with Google.', {}, LONG_WAIT)
}

// A sign-in screen of which the answer comes from buttons beside it.
function SignInScreen() {
  const [status, setStatus] = useState<SocialButtonStatus>('idle')
  const [startCount, setStartCount] = useState(0)

  function signIn() {
    setStatus('loading')
    setStartCount(startCount + 1)
  }

  function fail() {
    setStatus('failed')
  }

  return (
    <View>
      <Text>{`Started ${startCount} times`}</Text>
      <SocialButton
        entrance="none"
        failedLabel={copy.showcaseTryAgain}
        label={copy.showcaseGoogle}
        platform="google"
        status={status}
        onPress={signIn}
      />
      <Button entrance="none" label="Fail" onPress={fail} />
    </View>
  )
}

async function pressTwiceAndFail({ canvas, userEvent }: PlayStep) {
  const signInButton = canvas.getByRole('button', {
    name: copy.showcaseGoogle,
  })

  const heightBefore = signInButton.getBoundingClientRect().height
  const widthBefore = signInButton.getBoundingClientRect().width

  await userEvent.click(signInButton)
  await userEvent.click(signInButton)
  await expect(canvas.getByText('Started 1 times')).toBeVisible()

  await canvas.findByRole('button', { name: `${copy.showcaseGoogle}, Loading` })
  await expect(signInButton.getBoundingClientRect().height).toBe(heightBefore)
  await expect(signInButton.getBoundingClientRect().width).toBe(widthBefore)

  await userEvent.click(canvas.getByRole('button', { name: 'Fail' }))
  await canvas.findByRole('button', {
    name: `${copy.showcaseGoogle}, ${copy.showcaseTryAgain}`,
  })

  await canvas.findByRole('button', { name: copy.showcaseGoogle }, LONG_WAIT)
  await userEvent.click(signInButton)
  await expect(canvas.getByText('Started 2 times')).toBeVisible()
}

interface WordsFit {
  button: HTMLElement
  words: HTMLElement
}

// The logo and the words stand inside the button and don't touch each other.
async function expectWordsToFit({ button, words }: WordsFit) {
  const plate = button.getBoundingClientRect()
  const logo = button.querySelector('svg[width="20"]')

  if (logo == null) {
    throw new Error('The logo is missing')
  }

  await waitFor(async function expectSettled() {
    const logoPlace = logo.getBoundingClientRect()
    const wordsPlace = words.getBoundingClientRect()
    const isLogoFirst = logoPlace.right < wordsPlace.left
    const isLogoLast = logoPlace.left > wordsPlace.right
    const contentLeft = Math.min(logoPlace.left, wordsPlace.left)
    const contentRight = Math.max(logoPlace.right, wordsPlace.right)
    const roomLeft = contentLeft - plate.left
    const roomRight = plate.right - contentRight

    await expect(isLogoFirst || isLogoLast).toBe(true)
    await expect(roomLeft).toBeGreaterThan(8)
    await expect(Math.abs(roomLeft - roomRight)).toBeLessThan(2)
  })
}

interface LongWordsProps {
  direction: Direction
}

function LongWords({ direction }: LongWordsProps) {
  const [status, setStatus] = useState<SocialButtonStatus>('idle')

  function signIn() {
    setStatus('loading')
  }

  function fail() {
    setStatus('failed')
  }

  return (
    <DirectionProvider direction={direction} entrance="none">
      <View style={looks.narrow}>
        <SocialButton
          entrance="none"
          failedLabel={ENDLESS_WORDS}
          label={copy.showcaseGoogle}
          loadingLabel={LONG_WORDS}
          platform="google"
          status={status}
          onPress={signIn}
        />
      </View>
      <Button entrance="none" label="Fail" onPress={fail} />
    </DirectionProvider>
  )
}

async function readLongWords({ canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: copy.showcaseGoogle })
  const widthBefore = button.getBoundingClientRect().width
  const heightBefore = button.getBoundingClientRect().height

  await userEvent.click(button)

  const longWords = await within(button).findByText(LONG_WORDS)

  await expect(longWords.scrollWidth).toBe(longWords.clientWidth)
  await expectWordsToFit({ button, words: longWords })

  await userEvent.click(canvas.getByRole('button', { name: 'Fail' }))

  const endlessWords = await within(button).findByText(ENDLESS_WORDS)

  await expect(endlessWords.scrollWidth).toBeGreaterThan(
    endlessWords.clientWidth,
  )
  await expectWordsToFit({ button, words: endlessWords })
  await expect(button.getBoundingClientRect().width).toBe(widthBefore)
  await expect(button.getBoundingClientRect().height).toBe(heightBefore)
}

const LONG_WORDS = 'Waiting for you in the other window'
const ENDLESS_WORDS =
  'Google closed the window before you were finished, press to try again'

const looks = StyleSheet.create({
  narrow: {
    width: 350,
  },
})

function showLongWords() {
  return <LongWords direction="ltr" />
}

function showLongWordsRightToLeft() {
  return <LongWords direction="rtl" />
}

function showShowcase() {
  return <SocialButtonShowcase />
}

function showSignInScreen() {
  return <SignInScreen />
}

const LONG_WAIT = { timeout: 8000 }

export const Brands: Story = {}

export const SignIn: Story = { render: showShowcase, play: signInWithGoogle }

export const OnePressUntilItFails: Story = {
  render: showSignInScreen,
  play: pressTwiceAndFail,
}

export const LongerWords: Story = {
  render: showLongWords,
  play: readLongWords,
}

export const LongerWordsRightToLeft: Story = {
  render: showLongWordsRightToLeft,
  play: readLongWords,
}

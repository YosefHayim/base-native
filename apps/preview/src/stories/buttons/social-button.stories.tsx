import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor, within } from 'storybook/test'
import { Button } from 'touchmade/button'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { type Direction, DirectionProvider } from 'touchmade/direction'
import {
  listSocialPlatforms,
  SocialButton,
  type SocialButtonStatus,
} from 'touchmade/social-button'

import copy from '@/copy/social-button.json'
import { ThemeScope } from '@/docs/theme/theme-scope'
import { SocialButtonExamples } from '@/examples/buttons/social-button-examples'
import { SocialButtonShowcase } from '@/examples/buttons/social-button-showcase'
import { wait } from '@/stories/steps/wait'
import {
  drawPageWithoutWords,
  measureWordsContrast,
} from '@/stories/steps/words-contrast'

const meta = {
  title: 'Social button',
  component: SocialButtonExamples,
} satisfies Meta<typeof SocialButtonExamples>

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

  function finish() {
    setStatus('done')
  }

  return (
    <View>
      <Text>{`Started ${startCount} times`}</Text>
      <SocialButton
        entrance="none"
        words={{ failed: copy.showcaseTryAgain }}
        label={copy.showcaseGoogle}
        platform="google"
        status={status}
        onPress={signIn}
      />
      <Button entrance="none" label="Fail" onPress={fail} />
      <Button entrance="none" label="Finish" onPress={finish} />
    </View>
  )
}

// The browser says the words of this part aloud when they change.
function readSpokenWords(canvasElement: HTMLElement) {
  return canvasElement.querySelector('[aria-live="polite"]')
}

async function finishSigningIn({ canvas, canvasElement, userEvent }: PlayStep) {
  const signInButton = canvas.getByRole('button', {
    name: copy.showcaseGoogle,
  })

  const sizeBefore = signInButton.getBoundingClientRect()

  await expect(readSpokenWords(canvasElement)).toHaveTextContent('')

  await userEvent.click(signInButton)
  await canvas.findByRole('button', { name: `${copy.showcaseGoogle}, Loading` })
  await expect(readSpokenWords(canvasElement)).toHaveTextContent('Loading')

  await userEvent.click(canvas.getByRole('button', { name: 'Finish' }))
  await canvas.findByRole('button', { name: `${copy.showcaseGoogle}, Done` })
  await expect(readSpokenWords(canvasElement)).toHaveTextContent('Done')

  const sizeWhenDone = signInButton.getBoundingClientRect()

  await expect(sizeWhenDone.width).toBe(sizeBefore.width)
  await expect(sizeWhenDone.height).toBe(sizeBefore.height)
}

async function pressTwiceAndFail({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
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
  await expect(readSpokenWords(canvasElement)).toHaveTextContent(
    copy.showcaseTryAgain,
  )

  await canvas.findByRole('button', { name: copy.showcaseGoogle }, LONG_WAIT)
  await userEvent.click(signInButton)
  await expect(canvas.getByText('Started 2 times')).toBeVisible()
}

interface WordsFit {
  button: HTMLElement
  words: HTMLElement
  // Where the logo stood before anybody pressed.
  logoLeft: number
}

function findLogo(button: HTMLElement): Element {
  const logo = button.querySelector('svg[width="20"]')

  if (logo == null) {
    throw new Error('The logo is missing')
  }

  return logo
}

// The logo and the words stand inside the button and don't touch each other, and
// the logo stands where it always was.
async function expectWordsToFit({ button, words, logoLeft }: WordsFit) {
  const plate = button.getBoundingClientRect()
  const logo = findLogo(button)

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
    await expect(roomRight).toBeGreaterThan(8)
    // The whole button shakes its head for a moment when it fails.
    await expect(Math.abs(logoPlace.left - logoLeft)).toBeLessThan(0.5)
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
      <View style={styles.narrow}>
        <SocialButton
          entrance="none"
          words={{ failed: ENDLESS_WORDS, loading: LONG_WORDS }}
          label={copy.showcaseGoogle}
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
  const logoLeft = findLogo(button).getBoundingClientRect().left

  await userEvent.click(button)

  const longWords = await within(button).findByText(LONG_WORDS)

  await expect(longWords.scrollWidth).toBe(longWords.clientWidth)
  await expectWordsToFit({ button, words: longWords, logoLeft })

  await userEvent.click(canvas.getByRole('button', { name: 'Fail' }))

  const endlessWords = await within(button).findByText(ENDLESS_WORDS)

  await expect(endlessWords.scrollWidth).toBeGreaterThan(
    endlessWords.clientWidth,
  )
  await expectWordsToFit({ button, words: endlessWords, logoLeft })
  await expect(button.getBoundingClientRect().width).toBe(widthBefore)
  await expect(button.getBoundingClientRect().height).toBe(heightBefore)
}

const LONG_WORDS = 'Waiting for you in the other window'
const ENDLESS_WORDS =
  'Google closed the window before you were finished, press to try again'

const styles = StyleSheet.create({
  narrow: {
    width: 350,
  },
  start: {
    alignItems: 'flex-start',
  },
})

function showLongWords() {
  return <LongWords direction="ltr" />
}

function showLongWordsRightToLeft() {
  return <LongWords direction="rtl" />
}

function EveryLogo() {
  const [status, setStatus] = useState<SocialButtonStatus>('idle')

  function startWaiting() {
    setStatus('loading')
  }

  return (
    <View>
      <Button entrance="none" label="Wait" onPress={startWaiting} />

      {THEME_MODES.map(function showTheme(themeMode) {
        return (
          <ThemeScope key={themeMode} themeMode={themeMode}>
            <View>
              <LogosInBothColors status={status} />
            </View>
          </ThemeScope>
        )
      })}
    </View>
  )
}

interface LogosInBothColorsProps {
  status: SocialButtonStatus
}

function LogosInBothColors({ status }: LogosInBothColorsProps) {
  return listSocialPlatforms().map(function showBothColors(platform) {
    return (
      <View key={platform} style={styles.narrow}>
        <SocialButton
          entrance="none"
          label={LOGO_WORDS}
          platform={platform}
          status={status}
        />
        <SocialButton
          entrance="none"
          label={LOGO_WORDS}
          platform={platform}
          status={status}
          variant="color"
        />
      </View>
    )
  })
}

async function compareWordsContrast({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
  const allWords = canvas.getAllByText(LOGO_WORDS)
  const restingPage = await drawPageWithoutWords(canvasElement)

  const restingContrasts = allWords.map(function measureAtRest(words) {
    return measureWordsContrast(restingPage, words)
  })

  await expect(allWords).toHaveLength(84)
  await expect(Math.max(...restingContrasts)).toBeGreaterThan(15)

  await userEvent.click(canvas.getByRole('button', { name: 'Wait' }))

  for (const waitMilliseconds of MOMENTS_OF_WAITING) {
    await wait(waitMilliseconds)

    const waitingPage = await drawPageWithoutWords(canvasElement)

    for (const [position, words] of allWords.entries()) {
      const restingContrast = restingContrasts[position] ?? 0
      const lowestAllowed = Math.min(READABLE_CONTRAST, restingContrast)
      const waitingContrast = measureWordsContrast(waitingPage, words)

      await expect(waitingContrast).toBeGreaterThan(lowestAllowed - 0.05)
    }
  }
}

const THEME_MODES = ['light', 'dark'] as const
const LOGO_WORDS = 'Continue with this logo'
const READABLE_CONTRAST = 4.5
const MOMENTS_OF_WAITING = [700, 450, 450, 450, 450, 450, 450, 450]

async function readIconOnlyName({ canvas }: PlayStep) {
  await expect(canvas.getByRole('button', { name: 'Google' })).toBeVisible()
}

function showIconOnly() {
  return <SocialButton entrance="none" platform="google" />
}

function showIconsInAColumn() {
  return (
    <View style={styles.narrow}>
      <SocialButton entrance="none" platform="google" />
      <SocialButton entrance="none" platform="apple" size="md" />
    </View>
  )
}

async function measureSquares({ canvas }: PlayStep) {
  for (const button of canvas.getAllByRole('button')) {
    const { width, height } = button.getBoundingClientRect()

    await expect(width).toBe(height)
  }
}

function showEveryLogo() {
  return <EveryLogo />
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

export const DoneIsSpoken: Story = {
  render: showSignInScreen,
  play: finishSigningIn,
}

export const IconOnlyHasAName: Story = {
  render: showIconOnly,
  play: readIconOnlyName,
}

export const IconOnlyIsASquareInAColumn: Story = {
  render: showIconsInAColumn,
  play: measureSquares,
}

function showAppleInAColorfulApp() {
  return (
    <DesignProvider colorMode="light" design={BLUE_WORDS}>
      <View style={styles.start}>
        <SocialButton
          entrance="none"
          label={copy.showcaseApple}
          platform="apple"
        />
      </View>
    </DesignProvider>
  )
}

async function checkAppleRules({ canvas }: PlayStep) {
  const button = canvas.getByRole('button', { name: copy.showcaseApple })
  const words = within(button).getByText(copy.showcaseApple)
  const plate = button.getBoundingClientRect()
  const wordsPlace = words.getBoundingClientRect()
  const titleSize = Number.parseFloat(getComputedStyle(words).fontSize)
  const roomAfterWords = plate.right - wordsPlace.right

  await expect(titleSize / plate.height).toBeCloseTo(0.43)
  await expect(roomAfterWords / plate.width).toBeGreaterThan(0.08)
  await expect(button).toHaveStyle({ backgroundColor: 'rgb(0, 0, 0)' })
  await expect(words).toHaveStyle({ color: 'rgb(255, 255, 255)' })
}

function showWaitingWithoutLight() {
  return (
    <View style={styles.start}>
      <SocialButton
        entrance="none"
        glow="none"
        label={copy.discord}
        platform="discord"
        status="loading"
      />
      <SocialButton
        entrance="none"
        glow={{ opacity: 1, blur: 0, spread: 3 }}
        label={copy.slack}
        loadingEffect="voice"
        platform="slack"
        status="loading"
      />
      <SocialButton
        entrance="none"
        label={copy.twitch}
        loadingEffect="voice"
        platform="twitch"
        status="loading"
      />
    </View>
  )
}

function readShadows(button: HTMLElement): string[] {
  const parts = Array.from(button.querySelectorAll('*'))

  const shadows = parts.map(function readShadow(part) {
    return getComputedStyle(part).boxShadow
  })

  return shadows.filter(function isDrawn(shadow) {
    return shadow != 'none'
  })
}

// The light comes one moment after the button is measured.
async function expectShadow(button: HTMLElement, shadow: string) {
  await waitFor(async function expectDrawn() {
    await expect(readShadows(button)[0]).toContain(shadow)
  })
}

async function waitWithoutLight({ canvas }: PlayStep) {
  const buttonWithoutLight = await canvas.findByRole('button', {
    name: `${copy.discord}, Loading`,
  })

  await waitFor(async function expectMovingLight() {
    const movingLight = buttonWithoutLight.querySelector(
      'svg:not([width="20"])',
    )

    await expect(movingLight).toBeInTheDocument()
  })

  await expect(readShadows(buttonWithoutLight)).toHaveLength(0)

  const buttonWithSharpLight = await canvas.findByRole('button', {
    name: `${copy.slack}, Loading`,
  })

  await expectShadow(buttonWithSharpLight, '0px 0px 0px 3px')

  const buttonWithUsualLight = await canvas.findByRole('button', {
    name: `${copy.twitch}, Loading`,
  })

  await expectShadow(buttonWithUsualLight, '0px 0px 7px 1px')
}

const BLUE_WORDS = createDesign({ light: { foreground: '#1d4ed8' } })

export const AppleFollowsItsRules: Story = {
  render: showAppleInAColorfulApp,
  play: checkAppleRules,
}

export const WordsStayReadable: Story = {
  render: showEveryLogo,
  play: compareWordsContrast,
}

export const WaitsWithoutLight: Story = {
  render: showWaitingWithoutLight,
  play: waitWithoutLight,
}

export const LongerWords: Story = {
  render: showLongWords,
  play: readLongWords,
}

export const LongerWordsRightToLeft: Story = {
  render: showLongWordsRightToLeft,
  play: readLongWords,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, mocked, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/walks/account.json'
import { AccountWalk } from '@/walks/account-walk'

const meta = {
  title: 'Walk through sign-in and first days',
  component: AccountWalk,
  args: {
    startsAt: 'welcome',
    insets: { top: 0, bottom: 0 },
    movesLike: 'iphone',
    onAwayChange: fn(),
    onHintChange: fn(),
    onBackChange: fn(),
  },
  decorators: [
    function inAPhone(ShowStory) {
      return (
        <View style={looks.phone}>
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof AccountWalk>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Role =
  | 'alertdialog'
  | 'button'
  | 'checkbox'
  | 'group'
  | 'heading'
  | 'radio'
  | 'switch'
  | 'textbox'

const LONG_WAIT = { timeout: 8000 }
const { person, secondStep, screens } = copy
const [firstCode, secondCode] = copy.emailCodes

function isInFront(element: HTMLElement) {
  return element.closest('[inert]') == null
}

async function findInFront(
  { canvas }: PlayStep,
  role: Role,
  name: string | RegExp,
) {
  return waitFor(function findIt() {
    const found = canvas.getAllByRole(role, { name }).filter(isInFront).at(-1)

    if (found == null) {
      throw new Error(`Nothing in front is called ${name}.`)
    }

    return found
  }, LONG_WAIT)
}

async function press(step: PlayStep, name: string | RegExp) {
  const button = await findInFront(step, 'button', name)

  await waitFor(function buttonIsReady() {
    expect(getComputedStyle(button).pointerEvents).not.toBe('none')
  }, LONG_WAIT)
  await step.userEvent.click(button)
}

async function choose(step: PlayStep, role: Role, name: string | RegExp) {
  const choice = await findInFront(step, role, name)

  await step.userEvent.click(choice)
}

async function write(step: PlayStep, name: string | RegExp, words: string) {
  // A password field has no role of its own.
  const field = await waitFor(function findField() {
    const found = step.canvas
      .getAllByLabelText(name, { selector: 'input' })
      .filter(isInFront)
      .at(-1)

    if (found == null) {
      throw new Error(`No field in front is called ${name}.`)
    }

    return found
  }, LONG_WAIT)

  await step.userEvent.clear(field)
  await step.userEvent.type(field, words)
}

// Once a screen stands still, it has the focus.
async function seesScreen(step: PlayStep, name: string) {
  const screen = await findInFront(step, 'group', name)

  await waitFor(function screenIsOpen() {
    expect(screen).toBeVisible()
  }, LONG_WAIT)
}

async function seesWords({ canvas }: PlayStep, words: string | RegExp) {
  await waitFor(function wordsInFront() {
    const found = canvas.getAllByText(words).filter(isInFront)

    expect(found.length).toBeGreaterThan(0)
  }, LONG_WAIT)
}

async function pressBrowserBack({ args }: PlayStep) {
  const goBack = mocked(args.onBackChange)?.mock.lastCall?.[0]

  await expect(goBack).toBeTypeOf('function')
  goBack?.()
}

async function signUp(step: PlayStep) {
  await press(step, 'Get started')
  await seesScreen(step, screens.signUp)
  await write(step, 'Name', person.name)
  await write(step, 'Email', person.email)
  await write(step, /^Password/, 'clay-and-coffee')
  await press(step, 'Create account')
  await seesScreen(step, screens.emailCode)
  await write(step, /code/i, firstCode ?? '')
  await seesScreen(step, screens.secondStep)
}

async function openRecoveryCodes(step: PlayStep) {
  await press(step, /^Authenticator app/)
  await press(step, "I've added it")
  await write(step, /code/i, secondStep.code)
  await seesWords(step, 'demo-0001')
}

async function answerQuestions(step: PlayStep) {
  await seesScreen(step, screens.questions)
  await choose(step, 'radio', /^Orders/)
  await press(step, 'One more')
  await press(step, 'Continue')
  await write(step, /team called/, 'Clay & Co')
  await press(step, 'Continue')
  await choose(step, 'checkbox', /^Status/)
  await press(step, 'Continue')
  await press(step, 'Skip')
  await seesWords(step, copy.questions.ready)
  await press(step, copy.questions.start)
}

export const FromWelcomeToATeam: Story = {
  async play(step) {
    await signUp(step)
    await openRecoveryCodes(step)
    await press(step, 'Continue')
    await press(step, 'I wrote them down')
    await press(step, 'Done')
    await answerQuestions(step)

    await seesScreen(step, screens.notifications)
    await press(step, 'Continue')
    await findInFront(step, 'alertdialog', copy.phoneQuestion.title)
    await press(step, copy.phoneQuestion.yes)

    await seesScreen(step, screens.privacy)
    await press(step, 'Only necessary')
    await press(step, 'Done')

    await seesScreen(step, screens.home)
    await seesWords(step, 'Clay & Co')
    await press(step, copy.home.start)
    await seesScreen(step, screens.invite)
  },
}

export const InviteThenSignOutAndIn: Story = {
  args: { startsAt: 'invite' },
  async play(step) {
    const { args } = step

    await press(step, 'Share my link')
    await seesWords(step, /are here because of you/)
    await press(step, 'Back')

    await press(step, 'Settings')
    await press(step, /^Sign out/)
    await seesScreen(step, screens.signIn)
    await expect(args.onBackChange).toHaveBeenLastCalledWith(null)

    await write(step, /^Password/, person.password)
    await press(step, 'Sign in')
    await seesScreen(step, screens.home)
    await seesWords(step, copy.home.setUp)
  },
}

export const ForgottenPassword: Story = {
  args: { startsAt: 'sign-in' },
  async play(step) {
    await press(step, 'Forgot password?')
    await seesScreen(step, screens.forgotPassword)
    await expect(await findInFront(step, 'textbox', 'Email')).toHaveValue(
      person.email,
    )
    await press(step, copy.forgotPassword.sendLink)

    await seesScreen(step, screens.emailCode)
    await write(step, /code/i, secondCode ?? '')

    await seesScreen(step, screens.newPassword)
    await write(step, /password/i, 'flour-and-salt')
    await press(step, /^Save/)
    await press(step, copy.newPassword.goOn)
    await seesScreen(step, screens.home)

    await press(step, 'Settings')
    await press(step, /^Sign out/)
    await write(step, /^Password/, person.password)
    await press(step, 'Sign in')
    await seesWords(step, copy.messages.wrongPassword)
    await write(step, /^Password/, 'flour-and-salt')
    await press(step, 'Sign in')
    await seesScreen(step, screens.home)
  },
}

export const TooManyWrongCodes: Story = {
  args: { startsAt: 'email-code' },
  async play(step) {
    const { args } = step

    await write(step, /code/i, '111111')
    await seesWords(step, copy.messages.wrongCode)
    await step.userEvent.keyboard('222222')
    await waitFor(function codeIsEmptyAgain() {
      expect(args.onHintChange).toHaveBeenCalled()
    })
    await new Promise(function waitForAnswer(finish) {
      setTimeout(finish, 1500)
    })
    await step.userEvent.keyboard('333333')
    await seesWords(step, copy.messages.tooManyCodes)
    await expect(args.onHintChange).toHaveBeenLastCalledWith(
      copy.hints.emailCodeClosed,
    )
  },
}

export const UnlockWithPin: Story = {
  args: { startsAt: 'unlock' },
  async play(step) {
    await press(step, copy.unlock.usePin)
    await seesScreen(step, screens.pin)

    for (const digit of ['1', '1', '1', '1']) {
      await press(step, digit)
    }

    await seesWords(step, copy.messages.wrongPin)

    for (const digit of ['2', '5', '8', '0']) {
      await press(step, digit)
    }

    await seesScreen(step, screens.home)
  },
}

export const BackKeepsWhatWasSaid: Story = {
  args: { startsAt: 'questions' },
  async play(step) {
    await answerQuestions(step)
    await seesScreen(step, screens.notifications)
    await press(step, 'Not now')
    await seesScreen(step, screens.privacy)

    await pressBrowserBack(step)
    await seesScreen(step, screens.notifications)
    await pressBrowserBack(step)
    await seesScreen(step, screens.questions)
    await seesWords(step, 'Clay & Co')
  },
}

export const LeavingTheCodesIsAsked: Story = {
  args: { startsAt: 'sign-up' },
  async play(step) {
    await press(step, 'Continue with Google')
    await answerQuestions(step)
    await press(step, 'Not now')
    await press(step, 'Only necessary')
    await press(step, 'Done')

    await press(step, 'Settings')
    await press(step, /^Second step/)
    await openRecoveryCodes(step)

    await pressBrowserBack(step)
    await findInFront(step, 'alertdialog', copy.codesQuestion.title)
    await press(step, copy.codesQuestion.yes)
    await seesWords(step, 'demo-0001')

    await pressBrowserBack(step)
    await press(step, copy.codesQuestion.no)
    await seesScreen(step, screens.settings)
  },
}

export const TheOtherWayAround: Story = {
  args: { startsAt: 'sign-in' },
  decorators: [
    function fromRightToLeft(ShowStory) {
      return (
        <DirectionProvider direction="rtl" style={looks.fill}>
          <ShowStory />
        </DirectionProvider>
      )
    },
  ],
  async play(step) {
    await write(step, /^Password/, person.password)
    await press(step, 'Sign in')
    await seesScreen(step, screens.home)
  },
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 780,
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
  },
})

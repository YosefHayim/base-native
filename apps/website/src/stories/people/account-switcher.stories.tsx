import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { expect, fn, waitFor, within } from 'storybook/test'
import { AccountSwitcher } from 'touchmade/account-switcher'

import {
  club,
  personal,
  studio,
} from '@/examples/people/account-switcher-accounts'
import { AccountSwitcherExamples } from '@/examples/people/account-switcher-examples'
import { waitForFrame } from '@/stories/steps/wait'

const meta = {
  title: 'Account switcher',
  component: AccountSwitcher,
  args: {
    accounts: [personal, studio, club],
    defaultValue: personal.id,
    entrance: 'none',
    onAddPress: fn(),
    onSignInPress: fn(),
    onSwitch: fn(),
  },
} satisfies Meta<typeof AccountSwitcher>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const PERSONAL_IS_OPEN =
  'Switch account, Noa Lindqvist, noa@example.com, 3 unread in other accounts'
const STUDIO_IS_OPEN =
  'Switch account, Hanabi Studio, 12 members, 2 unread in other accounts'

// The list opens in a window of its own, outside of the story.
const page = within(document.body)

async function openList({ canvas, userEvent }: PlayStep, buttonName: string) {
  await userEvent.click(canvas.getByRole('button', { name: buttonName }))
}

function findRow(name: RegExp) {
  return page.findByRole('menuitemradio', { name })
}

async function switchToStudio(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await openList(step, PERSONAL_IS_OPEN)
  await expect(await findRow(/Noa Lindqvist/)).toBeChecked()

  await userEvent.click(await findRow(/Hanabi Studio/))
  await expect(args.onSwitch).toHaveBeenCalledExactlyOnceWith(studio.id)
  await expect(
    await canvas.findByRole('button', { name: STUDIO_IS_OPEN }),
  ).toBeVisible()
  await waitFor(async function hearThatTheListIsClosed() {
    await expect(page.queryByRole('menuitemradio')).toBeNull()
  })
}

// The closed list shrinks into its button for a moment, as a picture.
async function skipTheClosingPicture(step: PlayStep) {
  await openList(step, PERSONAL_IS_OPEN)
  await step.userEvent.click(await findRow(/Hanabi Studio/))

  const partsOfPicture =
    document.querySelectorAll<HTMLElement>('body > [inert] *')

  for (const part of partsOfPicture) {
    await expect(part.tabIndex).toBe(-1)
  }
}

async function moveWithTheKeys(step: PlayStep) {
  const { userEvent, args } = step

  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  await waitFor(async function startsAtTheFirstRow() {
    await expect(await findRow(/Noa Lindqvist/)).toHaveFocus()
  })

  // The arrows only look. Another account opens after Enter, never before.
  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  await expect(await findRow(/Rowing club/)).toHaveFocus()
  await expect(args.onSwitch).not.toHaveBeenCalled()

  await userEvent.keyboard('{Enter}')
  await expect(args.onSwitch).toHaveBeenCalledExactlyOnceWith(club.id)
}

async function stayAfterAFailure(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await openList(step, PERSONAL_IS_OPEN)
  await userEvent.click(await findRow(/Hanabi Studio/))

  await expect(await page.findByRole('alert')).toHaveTextContent(
    'Hanabi Studio did not open. Try again.',
  )
  await expect(await findRow(/Noa Lindqvist/)).toBeChecked()

  await userEvent.click(await findRow(/Hanabi Studio/))
  await expect(args.onSwitch).toHaveBeenCalledTimes(2)

  await userEvent.keyboard('{Escape}')
  await expect(
    await canvas.findByRole('button', { name: PERSONAL_IS_OPEN }),
  ).toBeVisible()
}

let answerFromTheServer: (() => void) | undefined
let failOnTheServer: (() => void) | undefined

// The story decides when the server answers, and what.
function waitForAnswer() {
  return new Promise<void>(function keepAnswer(answer, fail) {
    answerFromTheServer = answer
    failOnTheServer = function loseConnection() {
      fail(new Error('Network request failed'))
    }
  })
}

async function openOneAtATime(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await openList(step, PERSONAL_IS_OPEN)
  await userEvent.dblClick(await findRow(/Hanabi Studio/))
  await expect(await findRow(/Rowing club/)).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  await expect(await findRow(/Noa Lindqvist/)).toBeChecked()
  await expect(args.onSwitch).toHaveBeenCalledExactlyOnceWith(studio.id)

  answerFromTheServer?.()
  await expect(
    await canvas.findByRole('button', { name: STUDIO_IS_OPEN }),
  ).toBeVisible()
}

async function hearOfAFailureLater(step: PlayStep) {
  const { canvas, userEvent } = step

  await openList(step, PERSONAL_IS_OPEN)
  await userEvent.click(await findRow(/Hanabi Studio/))
  await userEvent.keyboard('{Escape}')
  await expect(
    await canvas.findByRole('button', { name: /Opening Hanabi Studio/ }),
  ).toBeVisible()

  failOnTheServer?.()
  await expect(
    await canvas.findByRole('button', {
      name: /Noa Lindqvist, Hanabi Studio did not open/,
    }),
  ).toBeVisible()
}

// The switch fails here, and then the app opens the account by itself.
function OpensInAnotherWay() {
  const [accountId, setAccountId] = useState(personal.id)

  async function openLater(nextId: string) {
    setTimeout(function openAnyway() {
      setAccountId(nextId)
    }, 300)

    throw new Error('Network request failed')
  }

  return (
    <AccountSwitcher
      accounts={[personal, studio, club]}
      entrance="none"
      value={accountId}
      onSwitch={openLater}
    />
  )
}

async function forgetTheOldFailure(step: PlayStep) {
  const { canvas } = step

  await openList(step, PERSONAL_IS_OPEN)
  await step.userEvent.click(await findRow(/Hanabi Studio/))
  await expect(
    await canvas.findByRole('button', { name: STUDIO_IS_OPEN }),
  ).toBeInTheDocument()
}

async function signInAgain(step: PlayStep) {
  const { userEvent, args } = step

  await openList(step, 'Switch account, Noa Lindqvist, noa@example.com')
  await userEvent.click(await findRow(/Hanabi Studio.*Signed out.*Sign in/))
  await expect(args.onSignInPress).toHaveBeenCalledExactlyOnceWith(studio.id)
  await expect(args.onSwitch).not.toHaveBeenCalled()
}

async function addTheFirst({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Add an account' }))
  await expect(args.onAddPress).toHaveBeenCalledOnce()
  await waitForFrame()
  await expect(page.queryByRole('menu')).toBeNull()
}

async function showWithoutAButton({ canvas }: PlayStep) {
  await expect(canvas.getByText('Noa Lindqvist')).toBeVisible()
  await expect(canvas.queryByRole('button')).toBeNull()
}

async function guessNobody({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: /Choose an account/ }),
  ).toBeVisible()
}

export const Switch: Story = { play: switchToStudio }

export const TabSkipsTheClosingPicture: Story = { play: skipTheClosingPicture }

export const Keyboard: Story = { play: moveWithTheKeys }

export const FailedSwitch: Story = {
  args: {
    onSwitch: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: stayAfterAFailure,
}

export const OneAtATime: Story = {
  args: { onSwitch: fn(waitForAnswer) },
  play: openOneAtATime,
}

export const ClosedWhileItOpens: Story = {
  args: { onSwitch: fn(waitForAnswer) },
  play: hearOfAFailureLater,
}

export const OpenedAfterAll: Story = {
  render: function showOpenedAfterAll() {
    return <OpensInAnotherWay />
  },
  play: forgetTheOldFailure,
}

export const SignedOutElsewhere: Story = {
  args: { accounts: [personal, { ...studio, signedOut: true }] },
  play: signInAgain,
}

export const NoAccountYet: Story = {
  args: { accounts: [], defaultValue: null },
  play: addTheFirst,
}

export const OnlyOne: Story = {
  render: function showOnlyOne() {
    return <AccountSwitcher accounts={[personal]} defaultValue={personal.id} />
  },
  play: showWithoutAButton,
}

export const OpenOneWasRemoved: Story = {
  args: { value: 'removed' },
  play: guessNobody,
}

export const EveryState: Story = {
  render: function showEveryState() {
    return <AccountSwitcherExamples />
  },
}

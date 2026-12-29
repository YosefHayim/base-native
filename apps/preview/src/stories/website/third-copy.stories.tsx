import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, spyOn } from 'storybook/test'

import { CopyCodeButton } from '@/docs/component-page/copy-code-button'
import { ArrivingOffer } from '@/offer/arriving-offer'
import type { SavedAnswer } from '@/offer/save-email'
import { offerWords } from '@/offer/words'
import {
  forgetSupport,
  LONGEST_ARRIVAL,
  MADE_UP_PAGE,
  waitForTwoMoreLooks,
  writeSupportPage,
} from '@/stories/steps/support-visit'
import { ArrivingSupport } from '@/support/arriving-support'
import { supportWords } from '@/support/words'

const COPY = 'Copy the command'

// A file of its own, because all stories of a file are one visit, and here
// nothing was copied yet.
const meta = {
  title: 'Third copy',
  component: ComponentPage,
  beforeEach: arriveWithClosedTicket,
} satisfies Meta<typeof ComponentPage>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The tab of the ticket stands there, and nobody opens it.
function arriveWithClosedTicket() {
  const storyAddress = window.location.href
  const removeSupportPage = writeSupportPage(MADE_UP_PAGE)

  forgetSupport()
  window.localStorage.removeItem('touchmade-offer-email')
  window.localStorage.setItem('touchmade-offer-closed-at', `${Date.now()}`)
  spyOn(navigator.clipboard, 'writeText').mockResolvedValue()

  return function leave() {
    window.history.replaceState(null, '', storyAddress)
    removeSupportPage()
  }
}

async function saveEmail(): Promise<SavedAnswer> {
  return 'joined'
}

function ComponentPage() {
  return (
    <>
      <CopyCodeButton
        copiedLabel="Copied"
        label={COPY}
        sample="npx touchmade add button"
      />
      <ArrivingOffer pathname="/components/button" saveEmail={saveEmail} />
      <ArrivingSupport supportPage={MADE_UP_PAGE} />
    </>
  )
}

async function copyOnPage({ canvas, userEvent }: PlayStep, pathname: string) {
  window.history.replaceState(null, '', pathname)

  const copyButton = await canvas.findByRole(
    'button',
    { name: COPY },
    LONGEST_ARRIVAL,
  )

  await userEvent.click(copyButton)
  await canvas.findByRole('button', { name: 'Copied' })
}

export const InvitationComesAfterTheThirdCopiedComponent: Story = {
  async play(step) {
    const { canvas } = step
    const invitation = { name: supportWords.ltr.support }

    await canvas.findByRole(
      'button',
      { name: offerWords.ltr.open },
      LONGEST_ARRIVAL,
    )
    await copyOnPage(step, '/components/button')
    await copyOnPage(step, '/components/calendar')
    await waitForTwoMoreLooks()
    await expect(canvas.queryByRole('link', invitation)).toBeNull()

    await copyOnPage(step, '/components/sheet')
    await canvas.findByRole('link', invitation, LONGEST_ARRIVAL)
  },
}

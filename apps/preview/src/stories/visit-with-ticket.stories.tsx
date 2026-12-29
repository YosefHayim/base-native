import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { ArrivingOffer } from '@/offer/arriving-offer'
import type { SavedAnswer } from '@/offer/save-email'
import { offerWords } from '@/offer/words'
import { ArrivingSupport } from '@/support/arriving-support'
import { copiedComponents } from '@/support/copied-components'
import { supportWords } from '@/support/words'

import {
  forgetSupport,
  LONGEST_ARRIVAL,
  MADE_UP_PAGE,
  waitForTwoMoreLooks,
  writeSupportPage,
} from './support-visit'

const ticketWords = offerWords.ltr

// A file of its own, because one visit gets one invitation, and all stories of
// a file are one visit.
const meta = {
  title: 'Visit with the ticket',
  component: ReturningVisitor,
  beforeEach() {
    forgetSupport()
    window.localStorage.removeItem('touchmade-offer-email')
    window.localStorage.setItem('touchmade-offer-closed-at', `${Date.now()}`)

    return writeSupportPage(MADE_UP_PAGE)
  },
} satisfies Meta<typeof ReturningVisitor>

export default meta

type Story = StoryObj<typeof meta>

async function saveEmail(): Promise<SavedAnswer> {
  return 'joined'
}

// The ticket was closed on another visit, so only its tab stands at the edge.
function ReturningVisitor() {
  return (
    <>
      <ArrivingOffer pathname="/components/button" saveEmail={saveEmail} />
      <ArrivingSupport look="receipt" supportPage={MADE_UP_PAGE} />
    </>
  )
}

export const OpenedTicketMeansNoInvitationToSupport: Story = {
  async play({ canvas, userEvent }) {
    const ticketTab = await canvas.findByRole(
      'button',
      { name: ticketWords.open },
      LONGEST_ARRIVAL,
    )

    await userEvent.click(ticketTab)
    await canvas.findByRole('dialog', { name: ticketWords.offer })
    await userEvent.click(
      canvas.getByRole('button', { name: ticketWords.close }),
    )
    await canvas.findByRole(
      'button',
      { name: ticketWords.open },
      LONGEST_ARRIVAL,
    )

    copiedComponents.note('/components/button')
    copiedComponents.note('/components/calendar')
    copiedComponents.note('/components/sheet')
    await waitForTwoMoreLooks()

    await expect(
      canvas.queryByRole('link', { name: supportWords.ltr.support }),
    ).toBeNull()
  },
}

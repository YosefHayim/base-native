import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'

import { ArrivingOffer } from '@/offer/arriving-offer'
import type { SavedAnswer } from '@/offer/save-email'
import { ShownOffer } from '@/offer/shown-offer'
import { useOffer } from '@/offer/use-offer'
import { offerWords } from '@/offer/words'

const words = offerWords.ltr
const EMAIL = 'dana@northside.com'
const LONGEST_ARRIVAL = { timeout: 6000 }
const LONGER_THAN_ARRIVAL = 4500

interface OfferStoryProps {
  answer: 'joined' | 'already' | 'none' | 'failure'
}

const meta = {
  title: 'Offer',
  component: OfferAtOnce,
  args: { answer: 'joined' },
  beforeEach: forgetOffer,
} satisfies Meta<typeof OfferAtOnce>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function forgetOffer() {
  window.localStorage.removeItem('touchmade-offer-closed-at')
  window.localStorage.removeItem('touchmade-offer-email')
}

function createServer(answer: OfferStoryProps['answer']) {
  return function saveEmail(): Promise<SavedAnswer> {
    return new Promise(function answerEmail(save, fail) {
      if (answer == 'failure') {
        fail(new Error('No connection'))
      }

      if (answer == 'joined' || answer == 'already') {
        save(answer)
      }
    })
  }
}

function OfferAtOnce({ answer }: OfferStoryProps) {
  const offer = useOffer(createServer(answer))

  if (offer.presence == 'away') {
    return (
      <Pressable role="button" onPress={offer.open}>
        <Text>Show the offer</Text>
      </Pressable>
    )
  }

  return <ShownOffer offer={offer} />
}

function WebsiteWithDialog({ answer }: OfferStoryProps) {
  const [pathname, setPathname] = useState('/button')
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  return (
    <>
      <Pressable
        role="button"
        onPress={function openNextPage() {
          setPathname('/calendar')
        }}
      >
        <Text>Next page</Text>
      </Pressable>
      <Pressable
        role="button"
        onPress={function toggleDialog() {
          setIsDialogOpen(isDialogOpen == false)
        }}
      >
        <Text>Open or close the search</Text>
      </Pressable>
      {isDialogOpen && (
        <View aria-label="Search" role="dialog">
          <Text>Search</Text>
        </View>
      )}
      <ArrivingOffer pathname={pathname} saveEmail={createServer(answer)} />
    </>
  )
}

function renderWebsite(args: OfferStoryProps) {
  return <WebsiteWithDialog {...args} />
}

async function openOffer({ canvas, userEvent }: PlayStep) {
  const showButton = await canvas.findByRole('button', {
    name: 'Show the offer',
  })

  await userEvent.click(showButton)
  await canvas.findByRole('dialog', { name: words.offer })
}

async function sendEmail(step: PlayStep, email: string) {
  await openOffer(step)
  await step.userEvent.type(
    step.canvas.getByLabelText(words.emailLabel),
    `${email}{Enter}`,
  )
}

async function waitForCursorInField({ canvas }: PlayStep) {
  await waitFor(function canBeCorrected() {
    expect(canvas.getByLabelText(words.emailLabel)).toHaveFocus()
  })
}

function waitLongerThanArrival() {
  return new Promise(function wait(finish) {
    setTimeout(finish, LONGER_THAN_ARRIVAL)
  })
}

export const Opened: Story = {
  play: openOffer,
}

export const ReadyToTear: Story = {
  async play(step) {
    await openOffer(step)
    await step.userEvent.type(
      step.canvas.getByLabelText(words.emailLabel),
      EMAIL,
    )
    await step.canvas.findByText(words.pullHint)
  },
}

export const EmailWithTypo: Story = {
  async play(step) {
    await sendEmail(step, 'dana@gmial.com')

    const rightEmail = await step.canvas.findByRole('button', {
      name: 'dana@gmail.com',
    })

    await step.userEvent.click(rightEmail)
    await step.canvas.findByText(words.joinedTitle)
  },
}

export const EmailNotComplete: Story = {
  async play(step) {
    await sendEmail(step, 'dana@')
    await step.canvas.findByText(words.wrongEmail)
    await waitForCursorInField(step)
  },
}

export const Sending: Story = {
  args: { answer: 'none' },
  async play(step) {
    await sendEmail(step, EMAIL)
    await waitFor(async function waitsForServer() {
      const field = step.canvas.getByLabelText(words.emailLabel)

      await expect(field).toHaveAttribute('readonly')
    })
    await expect(step.canvas.queryByText(words.joinedTitle)).toBeNull()
  },
}

export const NotSaved: Story = {
  args: { answer: 'failure' },
  async play(step) {
    spyOn(console, 'warn').mockImplementation(function stayQuiet() {})
    await sendEmail(step, EMAIL)
    await step.canvas.findByText(words.failed)
    await expect(step.canvas.getByLabelText(words.emailLabel)).toHaveValue(
      EMAIL,
    )
    await waitForCursorInField(step)
  },
}

export const OnTheList: Story = {
  async play(step) {
    await sendEmail(step, EMAIL)
    await step.canvas.findByText(words.joinedTitle)
  },
}

export const AlreadyOnTheList: Story = {
  args: { answer: 'already' },
  async play(step) {
    await sendEmail(step, EMAIL)
    await step.canvas.findByText(words.alreadyTitle)
  },
}

export const ClosedToItsTab: Story = {
  async play(step) {
    const { canvas, userEvent } = step

    await openOffer(step)
    await userEvent.click(canvas.getByRole('button', { name: words.close }))
    await userEvent.click(
      await canvas.findByRole('button', { name: words.open }),
    )
    await canvas.findByRole('dialog', { name: words.offer })
  },
}

export const ComesOnSecondPageAfterSearch: Story = {
  render: renderWebsite,
  async play({ canvas, userEvent }) {
    const search = canvas.getByRole('button', {
      name: 'Open or close the search',
    })

    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
    await userEvent.click(search)
    await waitLongerThanArrival()
    await expect(canvas.queryByRole('dialog', { name: words.offer })).toBeNull()

    await userEvent.click(search)
    await canvas.findByRole('dialog', { name: words.offer }, LONGEST_ARRIVAL)
  },
}

export const StaysClosedOnNextVisit: Story = {
  render: renderWebsite,
  beforeEach() {
    window.localStorage.setItem('touchmade-offer-closed-at', `${Date.now()}`)
  },
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
    await canvas.findByRole('button', { name: words.open }, LONGEST_ARRIVAL)
    await waitLongerThanArrival()
    await expect(canvas.queryByRole('dialog', { name: words.offer })).toBeNull()
  },
}

export const KnowsWhoIsOnTheList: Story = {
  render: renderWebsite,
  beforeEach() {
    window.localStorage.setItem('touchmade-offer-email', EMAIL)
  },
  async play({ canvas, userEvent }) {
    const savedTab = await canvas.findByRole(
      'button',
      { name: words.openSaved },
      LONGEST_ARRIVAL,
    )

    await userEvent.click(savedTab)
    await canvas.findByText(words.alreadyTitle)
    await expect(canvas.getByText(EMAIL)).toBeInTheDocument()
  },
}

export const WorksWithoutStorage: Story = {
  render: renderWebsite,
  async play({ canvas, userEvent }) {
    spyOn(console, 'warn').mockImplementation(function stayQuiet() {})
    spyOn(Storage.prototype, 'getItem').mockImplementation(blockStorage)
    spyOn(Storage.prototype, 'setItem').mockImplementation(blockStorage)

    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
    await canvas.findByRole('dialog', { name: words.offer }, LONGEST_ARRIVAL)
    await userEvent.click(canvas.getByRole('button', { name: words.close }))
    await canvas.findByRole('button', { name: words.open }, LONGEST_ARRIVAL)
    await waitLongerThanArrival()
    await expect(canvas.queryByRole('dialog', { name: words.offer })).toBeNull()
  },
}

function blockStorage(): never {
  throw new Error('This browser blocks its storage.')
}

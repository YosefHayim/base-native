import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect } from 'storybook/test'
import {
  RateApp,
  type RatingHistory,
  startRatingHistory,
  useRatingMoment,
} from 'touchmade/rate-app'

import { wait } from '@/stories/steps/wait'

const LONG_AGO = new Date('2026-01-01T09:00:00Z')
const LONGER_THAN_THE_PAUSE = 2400

interface RateStageProps {
  layout?: 'doors' | 'rows'
  // The first visit fails, as without a connection.
  storeFailsOnce?: boolean
}

function RateStage({ layout = 'doors', storeFailsOnce }: RateStageProps) {
  const [visits, setVisits] = useState(0)
  const [messages, setMessages] = useState(0)

  async function openStore() {
    setVisits(function addVisit(earlier) {
      return earlier + 1
    })
    await wait(200)

    if (storeFailsOnce == true && visits == 0) {
      throw new Error('No connection')
    }
  }

  return (
    <View>
      <RateApp
        appName="Parcels"
        layout={layout}
        store="google-play"
        onOpenStore={openStore}
        onWriteToUs={function countMessage() {
          setMessages(messages + 1)
        }}
      />
      <Text>{`Store ${visits}, messages ${messages}`}</Text>
    </View>
  )
}

function DeliveryDone({ onAsk }: { onAsk: () => void }) {
  const [history, setHistory] = useState<RatingHistory>(
    function startLongAgo() {
      return startRatingHistory(LONG_AGO)
    },
  )
  const { countGoodMoment } = useRatingMoment({
    history,
    appVersion: '2.4.0',
    onHistoryChange: setHistory,
    onAsk,
  })

  return (
    <Pressable accessibilityRole="button" onPress={countGoodMoment}>
      <Text>Finish</Text>
    </Pressable>
  )
}

function MomentStage() {
  const [askCount, setAskCount] = useState(0)
  const [isOpen, setIsOpen] = useState(true)

  return (
    <View>
      {isOpen && (
        <DeliveryDone
          onAsk={function countAsk() {
            setAskCount(askCount + 1)
          }}
        />
      )}
      <Pressable
        accessibilityRole="button"
        onPress={function leaveScreen() {
          setIsOpen(false)
        }}
      >
        <Text>Leave the screen</Text>
      </Pressable>
      <Text>{`Asked ${askCount} times`}</Text>
    </View>
  )
}

const meta = {
  title: 'Rate app',
  component: RateStage,
} satisfies Meta<typeof RateStage>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const STORE = { name: 'Rate on Google Play, Everybody can read it' }
const TEAM = { name: 'Write to us, Only our team reads it' }

async function offerBothWays({ canvas, userEvent }: PlayStep) {
  const store = canvas.getByRole('link', STORE)
  const team = canvas.getByRole('button', TEAM)

  await userEvent.click(team)
  await expect(canvas.getByText('Store 0, messages 1')).toBeVisible()
  await expect(store).toBeVisible()

  await userEvent.click(store)
  await expect(canvas.getByText('Store 1, messages 1')).toBeVisible()
  await expect(team).toBeVisible()
}

async function drawBothEquallyWide({ canvas }: PlayStep) {
  const store = canvas.getByRole('link', STORE).getBoundingClientRect()
  const team = canvas.getByRole('button', TEAM).getBoundingClientRect()

  await expect(Math.abs(store.width - team.width)).toBeLessThan(1)
  await expect(Math.abs(store.height - team.height)).toBeLessThan(1)
}

async function openTheStoreOnce({ canvas }: PlayStep) {
  const store = canvas.getByRole('link', STORE)

  store.click()
  store.click()

  await expect(await canvas.findByText('Store 1, messages 0')).toBeVisible()
}

async function sayThatTheStoreFailed({ canvas, userEvent }: PlayStep) {
  const store = canvas.getByRole('link', STORE)

  await userEvent.click(store)
  await expect(
    (await canvas.findAllByText('The store didn’t open.', { exact: false }))[0],
  ).toBeVisible()

  await userEvent.click(store)
  await expect(
    canvas.queryByText('The store didn’t open.', { exact: false }),
  ).toBeNull()
}

async function finish(count: number, { canvas, userEvent }: PlayStep) {
  for (const _delivery of Array.from({ length: count })) {
    await userEvent.click(canvas.getByRole('button', { name: 'Finish' }))
  }
}

async function askAfterAQuietMoment(step: PlayStep) {
  await finish(3, step)
  await wait(LONGER_THAN_THE_PAUSE)
  await expect(step.canvas.getByText('Asked 0 times')).toBeVisible()

  await finish(1, step)
  await expect(step.canvas.getByText('Asked 0 times')).toBeVisible()
  await wait(LONGER_THAN_THE_PAUSE)
  await expect(step.canvas.getByText('Asked 1 times')).toBeVisible()

  await finish(8, step)
  await wait(LONGER_THAN_THE_PAUSE)
  await expect(step.canvas.getByText('Asked 1 times')).toBeVisible()
}

async function waitForSomebodyWhoGoesOn(step: PlayStep) {
  await finish(4, step)
  await wait(1200)
  await finish(1, step)
  await wait(1200)
  await expect(step.canvas.getByText('Asked 0 times')).toBeVisible()

  await wait(1200)
  await expect(step.canvas.getByText('Asked 1 times')).toBeVisible()
}

async function letSomebodyLeave(step: PlayStep) {
  await finish(4, step)
  await step.userEvent.click(step.canvas.getByText('Leave the screen'))
  await wait(LONGER_THAN_THE_PAUSE)

  await expect(step.canvas.getByText('Asked 0 times')).toBeVisible()
}

function showMoments() {
  return <MomentStage />
}

export const BothWaysAreAlwaysThere: Story = { play: offerBothWays }

export const BothWaysAreEquallyLarge: Story = { play: drawBothEquallyWide }

export const BothWaysAreThereAsRows: Story = {
  args: { layout: 'rows' },
  play: offerBothWays,
}

export const TwoPressesOpenTheStoreOnce: Story = { play: openTheStoreOnce }

export const AStoreThatDoesNotOpenSaysSo: Story = {
  args: { storeFailsOnce: true },
  play: sayThatTheStoreFailed,
}

export const TheStoreIsAskedOnceAfterAQuietMoment: Story = {
  render: showMoments,
  play: askAfterAQuietMoment,
}

export const SomebodyWhoGoesOnIsNotInterrupted: Story = {
  render: showMoments,
  play: waitForSomebodyWhoGoesOn,
}

export const NobodyWhoLeavesIsAsked: Story = {
  render: showMoments,
  play: letSomebodyLeave,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { ConversationScreen } from 'touchmade/conversation-screen'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import {
  FlyingPictureRoom,
  FlyingPictureScreen,
} from 'touchmade/flying-picture'
import { InboxScreen } from 'touchmade/inbox-screen'

import inbox from '@/components/screens/inbox-screen/words.json'
import { exampleMessages, noa } from '@/docs/example-apps/conversation-example'

const NOA = 'noa'
const stillDesign = createDesign({ motion: { speed: 'off' } })

// Two screens of an app that opens them at once, so only the picture moves.
function TwoScreens() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <View style={styles.phone}>
      <FlyingPictureRoom>
        <FlyingPictureScreen inFront={isOpen == false}>
          <View style={styles.screen} testID="inbox">
            <InboxScreen
              conversations={inbox.conversations.map(function keepName({
                id,
                name,
                time,
                lastMessage,
              }) {
                return { id, name, time, lastMessage }
              })}
              flyingPictures={true}
              onOpen={function open() {
                setIsOpen(true)
              }}
            />
          </View>
        </FlyingPictureScreen>

        {isOpen && (
          <View style={styles.over} testID="conversation">
            <FlyingPictureScreen inFront={true}>
              <ConversationScreen
                conversationId={NOA}
                flyingPictureId={NOA}
                messages={exampleMessages}
                person={noa}
                onBack={function close() {
                  setIsOpen(false)
                }}
                onSend={function sendNothing() {}}
              />
            </FlyingPictureScreen>
          </View>
        )}
      </FlyingPictureRoom>
    </View>
  )
}

const meta = {
  title: 'Flying picture',
  component: TwoScreens,
} satisfies Meta<typeof TwoScreens>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The flying one is the only drawing outside of both screens. A test takes no
// time to move it, so it is there for one moment only.
function watchFlights(canvasElement: HTMLElement) {
  const flights = { count: 0 }

  const watcher = new MutationObserver(function countNew(changes) {
    for (const { addedNodes } of changes) {
      for (const added of addedNodes) {
        const isInTheAir =
          added instanceof HTMLElement &&
          added.closest('[data-testid]') == null &&
          added.querySelector('[data-testid]') == null &&
          added.querySelector('svg') != null

        flights.count += Number(isInTheAir)
      }
    }
  })

  watcher.observe(canvasElement, { childList: true, subtree: true })
  return flights
}

async function openNoa({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: /^Noa Levi/ }))

  const bar = await canvas.findByRole('button', { name: /^Noa Levi ?Online/ })

  await waitFor(function pictureIsThere() {
    expect(bar.querySelector('svg')).toBeVisible()
  })
}

async function openAndComeBack(step: PlayStep) {
  const { canvas, canvasElement, userEvent } = step
  const flights = watchFlights(canvasElement)

  await openNoa(step)
  await expect(flights.count).toBe(1)

  await userEvent.click(canvas.getByRole('button', { name: 'Back' }))
  await waitFor(function pictureIsInItsRow() {
    const row = canvas.getByRole('button', { name: /^Noa Levi/ })

    expect(row.querySelector('svg')).toBeVisible()
    expect(flights.count).toBe(2)
  })
}

export const FromTheRowAndBack: Story = { play: openAndComeBack }

async function openWithoutMotion(step: PlayStep) {
  const flights = watchFlights(step.canvasElement)

  await openNoa(step)
  await expect(flights.count).toBe(0)
}

export const WithLessMotion: Story = {
  render: function showWithoutMotion() {
    return (
      <DesignProvider design={stillDesign}>
        <TwoScreens />
      </DesignProvider>
    )
  },
  play: openWithoutMotion,
}

const styles = StyleSheet.create({
  phone: {
    width: 360,
    height: 640,
    overflow: 'hidden',
  },
  screen: {
    flex: 1,
    minHeight: 0,
  },
  over: {
    ...StyleSheet.absoluteFill,
  },
})

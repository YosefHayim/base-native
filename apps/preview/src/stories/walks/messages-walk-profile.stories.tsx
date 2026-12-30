import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import {
  findInFront,
  isGoneFromFront,
  pressInFront,
} from '@/stories/steps/walk-steps'
import { MessagesWalk } from '@/walks/messages-walk'

const meta = {
  title: 'Walk through a profile',
  component: MessagesWalk,
  args: {
    startsAt: 'conversation',
    insets: { top: 0, bottom: 0 },
    movesLike: 'iphone',
    onAwayChange: fn(),
    onLightSignsChange: fn(),
  },
  decorators: [
    function inAPhone(ShowStory) {
      return (
        <View style={styles.phone}>
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof MessagesWalk>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function lookAtEverything(step: PlayStep) {
  await pressInFront(step, /^Noa Levi ?Online/)
  await pressInFront(step, 'Open the photo')
  await findInFront(step, 'img', 'Noa Levi')
  await pressInFront(step, 'Close')

  await pressInFront(step, /^Everything you shared/)
  await findInFront(step, 'heading', 'Photos, files and links')
  await step.userEvent.click(
    (await step.canvas.findAllByRole('tab', { name: 'Files' }))[0] ??
      step.canvasElement,
  )
  await pressInFront(step, /^glaze-list\.txt/)
  await expect(await step.canvas.findByText(/coats of cobalt/)).toBeVisible()
  await pressInFront(step, 'Back')
  await pressInFront(step, 'Back')
  await pressInFront(step, 'Message')
  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
}

export const PhotosAndFilesLeadSomewhereAndBack: Story = {
  play: lookAtEverything,
}

async function openThePhotoInALowWindow(step: PlayStep) {
  await pressInFront(step, /^Noa Levi ?Online/)
  await pressInFront(step, 'Open the photo')

  const closeButton = await findInFront(step, 'button', 'Close')
  const photo = await findInFront(step, 'img', 'Noa Levi')
  const bottomOfWindow = step.canvas
    .getByTestId('low-window')
    .getBoundingClientRect().bottom

  await waitFor(async function photoHasLanded() {
    const { top, bottom, width, height } = photo.getBoundingClientRect()

    await expect(width).toBe(height)
    await expect(top).toBeGreaterThan(closeButton.getBoundingClientRect().top)
    await expect(bottom).toBeLessThan(bottomOfWindow)
    await expect(height).toBeLessThan(200)
  })
}

export const TheWholePhotoFitsInALowWindow: Story = {
  decorators: [
    function inALowWindow(ShowStory) {
      return (
        <View style={styles.lowWindow} testID="low-window">
          <ShowStory />
        </View>
      )
    },
  ],
  play: openThePhotoInALowWindow,
}

async function searchTheChat(step: PlayStep) {
  await pressInFront(step, /^Noa Levi ?Online/)
  await pressInFront(step, 'Search in the conversation')

  const field = await findInFront(
    step,
    'searchbox',
    'Search in the conversation',
  )

  await expect(field).toHaveFocus()
  await step.userEvent.type(field, 'kiln')
  await expect(await step.canvas.findByText('1 of 1')).toBeVisible()
  await expect(
    await findInFront(step, 'button', /Is the kiln still warm/),
  ).toBeVisible()

  await step.userEvent.type(field, ' oven')
  await expect(await step.canvas.findByText('Nothing found')).toBeVisible()

  await pressInFront(step, 'End the search')
  await expect(
    await findInFront(step, 'button', /^Noa Levi ?Online/),
  ).toBeVisible()
}

export const AnOldMessageIsFound: Story = { play: searchTheChat }

async function blockAndForgive(step: PlayStep) {
  await pressInFront(step, /^Noa Levi ?Online/)
  await pressInFront(step, 'Block')
  await expect(
    await step.canvas.findByText(/^They can't write to you or call you, and/),
  ).toBeVisible()
  await pressInFront(step, 'Block')

  await isGoneFromFront(step, 'button', 'Video call')
  await pressInFront(step, 'Back')
  await expect(await findInFront(step, 'alert')).toHaveTextContent(
    'You blocked this person',
  )

  await pressInFront(step, 'Unblock')
  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
  await expect(await findInFront(step, 'button', 'Video call')).toBeVisible()
}

export const BlockingCanBeTakenBack: Story = { play: blockAndForgive }

async function meetTheGroup(step: PlayStep) {
  await pressInFront(step, /^Studio/)
  await pressInFront(step, /^Studio/)
  await pressInFront(step, /^Omer Katz/)
  await waitFor(async function pageHasComeIn() {
    await expect(step.canvas.getByText('@omer.katz')).toBeVisible()
  })

  await pressInFront(step, 'Back')
  await findInFront(step, 'heading', 'In this group')
}

export const AGroupLeadsToItsPeople: Story = {
  args: { startsAt: 'inbox' },
  play: meetTheGroup,
}

async function openFromTheCall(step: PlayStep) {
  await pressInFront(step, 'Noa Levi')
  await expect(await step.canvas.findByText('@noa.clay')).toBeVisible()
  await expect(
    await findInFront(step, 'button', 'Back to the call with Noa Levi'),
  ).toBeVisible()
}

export const TheCallGoesOnOverTheirPage: Story = {
  args: { startsAt: 'call' },
  play: openFromTheCall,
}

const styles = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
  // As in the browser on the stage of a laptop.
  lowWindow: {
    height: 300,
  },
})

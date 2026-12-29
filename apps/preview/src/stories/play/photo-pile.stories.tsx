import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, waitFor, within } from 'storybook/test'
import { Button } from 'touchmade/button'
import { PhotoPile } from 'touchmade/photo-pile'

import copy from '@/copy/photo-pile.json'
import { PhotoPileShowcase } from '@/examples/play/photo-pile-showcase'

const meta = {
  title: 'Photo pile',
  component: PhotoPileShowcase,
} satisfies Meta<typeof PhotoPileShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const HARBOUR = 'Funchal harbour, Thursday 8 April, 09:12'

async function openAndPutBack({ canvas, userEvent }: PlayStep) {
  const harbour = canvas.getByRole('button', { name: HARBOUR })

  await expect(canvas.getByText(copy.tripName)).toBeVisible()
  await userEvent.click(harbour)

  await expect(harbour).toHaveAttribute('aria-expanded', 'true')
  await expect(canvas.getByText('Funchal harbour')).toBeVisible()
  // The photos behind an open one are out of a screen reader's reach.
  await expect(canvas.getAllByRole('button')).toHaveLength(1)

  await userEvent.click(harbour)

  await expect(harbour).toHaveAttribute('aria-expanded', 'false')
  await expect(canvas.getAllByRole('button')).toHaveLength(7)
}

async function openByKeyboard({ canvas, userEvent }: PlayStep) {
  const harbour = canvas.getByRole('button', { name: HARBOUR })

  harbour.focus()
  await userEvent.keyboard('{ArrowLeft}')

  await expect(canvas.getByText('Sunrise on Pico do Arieiro')).toBeVisible()

  await userEvent.keyboard('{Enter}')
  await expect(canvas.getAllByRole('button')).toHaveLength(1)

  await userEvent.keyboard('{Escape}')
  await waitFor(function allPhotosAreBack() {
    expect(canvas.getAllByRole('button')).toHaveLength(7)
  })
}

const HARBOUR_PHOTO = { id: 'harbour', label: 'Harbour' }
const SUMMIT_PHOTO = { id: 'summit', label: 'Summit' }
// Its address leads nowhere, so it stays an empty print.
const LOST_PHOTO = {
  id: 'lost',
  label: 'Lost',
  source: { uri: '/no-such-photo.jpg' },
}

function ChangingPile() {
  const [photos, setPhotos] = useState([SUMMIT_PHOTO, HARBOUR_PHOTO])

  function addPhoto() {
    setPhotos([LOST_PHOTO, SUMMIT_PHOTO, HARBOUR_PHOTO])
  }

  function removeHarbour() {
    setPhotos([SUMMIT_PHOTO])
  }

  function restoreHarbour() {
    setPhotos([SUMMIT_PHOTO, HARBOUR_PHOTO])
  }

  return (
    <View>
      <PhotoPile items={photos} />
      <Button label="Add" onPress={addPhoto} />
      <Button label="Remove" onPress={removeHarbour} />
      <Button label="Restore" onPress={restoreHarbour} />
    </View>
  )
}

function showChangingPile() {
  return <ChangingPile />
}

async function followTheOpenPhoto({ canvas, userEvent }: PlayStep) {
  const harbour = canvas.getByRole('button', { name: 'Harbour' })

  await userEvent.click(harbour)
  await userEvent.click(canvas.getByRole('button', { name: 'Add' }))

  await expect(harbour).toHaveAttribute('aria-expanded', 'true')

  const lost = canvas.getByLabelText('Lost')

  await expect(lost.offsetWidth).toBe(harbour.offsetWidth)
  await expect(lost.offsetHeight).toBe(harbour.offsetHeight)

  await userEvent.click(canvas.getByRole('button', { name: 'Remove' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Restore' }))

  // A photo that went away and came back does not open by itself.
  await expect(canvas.getByRole('button', { name: 'Harbour' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
}

function measureFan(pile: HTMLElement) {
  const photos = within(pile).getAllByRole('button')
  const starts = photos.map(function readStart(photo) {
    return photo.getBoundingClientRect().left
  })

  return Math.max(...starts) - Math.min(...starts)
}

// Beside the photos, where the pile has only its empty ground.
async function dragOnTheGround(step: PlayStep, pile: HTMLElement) {
  const ground = pile.firstElementChild
  const { left, top } = pile.getBoundingClientRect()

  if (ground == null) {
    throw new Error('The pile has no ground')
  }

  function readSpot(moved: number) {
    const across = left + 4 + moved
    const down = top + 4

    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  await step.userEvent.pointer([
    { keys: '[MouseLeft>]', target: ground, coords: readSpot(0) },
    { target: ground, coords: readSpot(90) },
    { target: ground, coords: readSpot(200) },
    { keys: '[/MouseLeft]', target: ground, coords: readSpot(200) },
  ])
}

async function dragBesideThePhotos(step: PlayStep) {
  const pile = step.canvas.getByRole('group', { name: copy.tripName })

  async function waitForSpread() {
    await waitFor(function pileIsSpread() {
      expect(measureFan(pile)).toBeGreaterThan(80)
    })
  }

  // The mouse alone spreads the pile, so the first drag folds it.
  await step.userEvent.hover(pile)
  await waitForSpread()

  await dragOnTheGround(step, pile)
  await waitFor(function pileIsFolded() {
    expect(measureFan(pile)).toBeLessThan(40)
  })

  await dragOnTheGround(step, pile)
  await waitForSpread()
}

async function dragAPhoto({ canvas, userEvent }: PlayStep) {
  const harbour = canvas.getByRole('button', { name: HARBOUR })
  const { left, top } = harbour.getBoundingClientRect()

  function readSpot(moved: number) {
    const across = left + 20 + moved
    const down = top + 20

    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: harbour, coords: readSpot(0) },
    { target: harbour, coords: readSpot(40) },
    { target: harbour, coords: readSpot(80) },
    { keys: '[/MouseLeft]', target: harbour, coords: readSpot(80) },
  ])

  // The end of a drag is not a press.
  await expect(harbour).toHaveAttribute('aria-expanded', 'false')
}

export const DraggedByAPhoto: Story = {
  play: dragAPhoto,
}

export const DraggedBesideThePhotos: Story = {
  play: dragBesideThePhotos,
}

export const FollowsPhotosById: Story = {
  render: showChangingPile,
  play: followTheOpenPhoto,
}

export const OpenedAndPutBack: Story = {
  play: openAndPutBack,
}

export const OpenedByKeyboard: Story = {
  play: openByKeyboard,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { PhotoPile } from 'base-native/photo-pile'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/photo-pile.json'
import { PhotoPileShowcase } from '@/pages/photo-pile-showcase'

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

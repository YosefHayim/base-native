import type { Meta, StoryObj } from '@storybook/react-native'
import { act, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, screen, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { Toaster, toast } from 'touchmade/toast'

import copy from '@/copy/toast.json'
import { waitMilliseconds } from '@/stories/drag'

const PHOTOS = ['Beach', 'Forest'] as const
const STAY_MILLISECONDS = 2000
const LANDS_WITHIN = 900
const STAY_WITH_TIME_TO_LOOK = 6000

type PhotoName = (typeof PHOTOS)[number]

interface PhotoAlbumProps {
  duration?: number
  showCloseButton?: boolean
}

function PhotoAlbum({
  duration = STAY_WITH_TIME_TO_LOOK,
  showCloseButton = true,
}: PhotoAlbumProps) {
  const [deletedPhotos, setDeletedPhotos] = useState<readonly PhotoName[]>([])

  function deletePhoto(photo: PhotoName) {
    function restorePhoto() {
      setDeletedPhotos(function keepOthers(photos) {
        return photos.filter(function isOther(deletedPhoto) {
          return deletedPhoto != photo
        })
      })
    }

    setDeletedPhotos(function addPhoto(photos) {
      return [...photos, photo]
    })
    toast(`${photo} deleted`, {
      actionLabel: copy.action,
      onActionPress: restorePhoto,
    })
  }

  return (
    <View style={looks.stage}>
      {PHOTOS.map(function showPhoto(photo) {
        function handleDelete() {
          deletePhoto(photo)
        }

        return (
          <View key={photo}>
            {deletedPhotos.includes(photo) == false && (
              <Text>{`${photo} is here`}</Text>
            )}
            <Button
              entrance="none"
              label={`Delete ${photo}`}
              onPress={handleDelete}
            />
          </View>
        )
      })}
      <Text>Album</Text>
      <Toaster
        words={{ close: copy.closeLabel }}
        duration={duration}
        showCloseButton={showCloseButton}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  stage: {
    width: 360,
    height: 420,
  },
})

const meta = {
  title: 'Toast pile under a finger',
  component: PhotoAlbum,
  beforeEach() {
    return function removeToasts() {
      toast.dismiss()
    }
  },
} satisfies Meta<typeof PhotoAlbum>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function touch(target: Element) {
  const { left, top } = target.getBoundingClientRect()
  const finger = new Touch({
    identifier: 1,
    target,
    clientX: left + 4,
    clientY: top + 4,
  })
  const down = {
    touches: [finger],
    targetTouches: [finger],
    changedTouches: [finger],
  }

  fireEvent.touchStart(target, down)
  fireEvent.touchEnd(target, {
    touches: [],
    targetTouches: [],
    changedTouches: [finger],
  })
}

function findToast(words: string) {
  const plate = screen.getByText(words).closest('[role=alert]')

  if (plate == null) {
    throw new Error(`Expected a toast around "${words}"`)
  }

  return plate
}

function readGap() {
  const olderToast = findToast('Beach deleted').getBoundingClientRect()
  const newerToast = findToast('Forest deleted').getBoundingClientRect()

  return newerToast.top - olderToast.bottom
}

// Pressed without a mouse, because a mouse would spread the pile by itself.
async function deleteBothPhotos({ canvas }: PlayStep) {
  for (const photo of PHOTOS) {
    await act(async function pressDelete() {
      canvas.getByRole('button', { name: `Delete ${photo}` }).click()
    })
    await screen.findByText(`${photo} deleted`)
  }

  await waitMilliseconds(LANDS_WITHIN)
  await expect(readGap()).toBeLessThan(-20)
}

async function waitUntilSpread() {
  await waitFor(async function standsApart() {
    await expect(readGap()).toBeGreaterThan(6)
  })
}

async function undoTheOlderOne(step: PlayStep) {
  const { canvas, userEvent } = step

  await deleteBothPhotos(step)
  await expect(canvas.queryByText('Beach is here')).toBeNull()
  await expect(canvas.queryByText('Forest is here')).toBeNull()

  touch(findToast('Forest deleted'))
  await waitUntilSpread()

  const undoButton = findToast('Beach deleted').querySelector('button')

  if (undoButton == null) {
    throw new Error('Expected a toast with an action')
  }

  await expect(undoButton).toHaveTextContent(copy.action)
  await userEvent.click(undoButton)

  await expect(await canvas.findByText('Beach is here')).toBeVisible()
  await expect(canvas.queryByText('Forest is here')).toBeNull()
  await waitFor(async function hasOneToastLeft() {
    await expect(screen.getAllByRole('alert')).toHaveLength(1)
  })
  await expect(screen.getByText('Forest deleted')).toBeVisible()

  toast.dismiss()
}

export const PressSpreadsThePileAndUndoRestoresTheRightOne: Story = {
  play: undoTheOlderOne,
}

async function readInPeace(step: PlayStep) {
  await deleteBothPhotos(step)
  touch(findToast('Forest deleted'))
  await waitUntilSpread()

  await waitMilliseconds(STAY_MILLISECONDS * 1.5)
  await expect(screen.getAllByRole('alert')).toHaveLength(2)

  await step.userEvent.click(step.canvas.getByText('Album'))
  await waitFor(
    async function areGone() {
      await expect(screen.queryAllByRole('alert')).toHaveLength(0)
    },
    { timeout: STAY_MILLISECONDS * 2 },
  )
}

export const TimeWaitsWhileThePileIsSpread: Story = {
  args: { duration: STAY_MILLISECONDS },
  play: readInPeace,
}

async function spreadBeforeItDismisses(step: PlayStep) {
  await deleteBothPhotos(step)

  await act(async function pressWords() {
    screen.getByText('Forest deleted').click()
  })
  await waitUntilSpread()
  await expect(screen.getAllByRole('alert')).toHaveLength(2)

  toast.dismiss()
}

export const FirstPressOnTheWordsOnlySpreadsThePile: Story = {
  args: { showCloseButton: false },
  play: spreadBeforeItDismisses,
}

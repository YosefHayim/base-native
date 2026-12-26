import type { Meta, StoryObj } from '@storybook/react-native'
import { OfflineOutbox, type OutboxItem } from 'base-native/offline-outbox'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

const FAILED_PHOTO: OutboxItem = {
  id: 'photo',
  title: 'Photo',
  state: 'failed',
}
const FAILED_NOTE: OutboxItem = { id: 'note', title: 'Note', state: 'failed' }
const SENDING_CALL: OutboxItem = { id: 'call', title: 'Call', state: 'sending' }
const SENT_FORM: OutboxItem = { id: 'form', title: 'Form', state: 'sent' }

const EVERY_STATE = [FAILED_PHOTO, FAILED_NOTE, SENDING_CALL, SENT_FORM]

interface OutboxProps {
  layout?: 'list' | 'bar'
}

function Outbox({ layout = 'list' }: OutboxProps) {
  const [changes, setChanges] = useState(EVERY_STATE)
  const [retried, setRetried] = useState<string[]>([])

  function rememberRetry(id: string) {
    setRetried(function addRetry(earlier) {
      return [...earlier, id]
    })
  }

  function failThePhotoAgain() {
    setChanges([{ ...FAILED_PHOTO }, FAILED_NOTE, SENDING_CALL, SENT_FORM])
  }

  function sendAll() {
    const sentChanges = changes.map(function toSent(change): OutboxItem {
      return { ...change, state: 'sent' }
    })

    setChanges(sentChanges)
  }

  function removeChange() {}

  return (
    <View>
      <OfflineOutbox
        items={changes}
        layout={layout}
        onRemove={removeChange}
        onRetry={rememberRetry}
        online
      />

      <Pressable accessibilityRole="button" onPress={failThePhotoAgain}>
        <Text>Fail the photo again</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={sendAll}>
        <Text>Send all</Text>
      </Pressable>
      <Text>{`Retried: ${retried.join(' ')}`}</Text>
    </View>
  )
}

const meta = {
  title: 'Offline outbox/Retry and remove',
  component: Outbox,
} satisfies Meta<typeof Outbox>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const RETRY_PHOTO = { name: 'Try again, Photo' }

// A busy phone hands over two waiting presses before it draws the first one.
async function retryOncePerFailure({ canvas, userEvent }: PlayStep) {
  const retry = canvas.getByRole('button', RETRY_PHOTO)

  retry.click()
  retry.click()

  await expect(await canvas.findByText('Retried: photo')).toBeVisible()
  await expect(canvas.queryByRole('button', RETRY_PHOTO)).toBeNull()

  await userEvent.click(canvas.getByText('Fail the photo again'))
  await userEvent.click(canvas.getByRole('button', RETRY_PHOTO))

  await expect(canvas.getByText('Retried: photo photo')).toBeVisible()
}

async function retryAllFromTheBar({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))

  await expect(canvas.getByText('Retried: photo note')).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Try again' })).toBeNull()
}

async function removeOnlyWhatIsStillHere({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: 'Remove, Photo' }),
  ).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: 'Remove, Call' }),
  ).toBeNull()
  await expect(
    canvas.queryByRole('button', { name: 'Remove, Form' }),
  ).toBeNull()
}

async function foldWhenAllSent({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText('Send all'))
  await expect(canvas.getByText('All 4 sent')).toBeVisible()

  await waitFor(
    function rowsAreGone() {
      return expect(canvas.queryByRole('listitem')).toBeNull()
    },
    { timeout: 3000 },
  )
}

export const AFailedChangeIsRetriedOnce: Story = {
  play: retryOncePerFailure,
}

export const TheBarRetriesEveryFailedChange: Story = {
  args: { layout: 'bar' },
  play: retryAllFromTheBar,
}

export const OnlyUnsentChangesCanBeRemoved: Story = {
  play: removeOnlyWhatIsStillHere,
}

export const TheListFoldsAwayOnceAllIsSent: Story = {
  play: foldWhenAllSent,
}

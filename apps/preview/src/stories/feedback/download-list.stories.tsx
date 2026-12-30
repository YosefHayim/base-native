import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect } from 'storybook/test'
import { type Download, DownloadList } from 'touchmade/download-list'

import {
  chapters,
  film,
  guide,
  map,
} from '@/examples/feedback/download-list-example'
import { wait } from '@/stories/steps/wait'

const LONGER_THAN_A_DOUBLE_TAP = 450

const failedFilm: Download = { ...film, state: 'failed' }
const offlineFilm: Download = {
  ...film,
  state: 'paused',
  pausedBy: 'no-connection',
}

interface ListStageProps {
  start: Download[]
  freeBytes?: number
}

function ListStage({ start, freeBytes }: ListStageProps) {
  const [downloads, setDownloads] = useState(start)
  const [calls, setCalls] = useState<string[]>([])

  function remember(call: string) {
    setCalls(function addCall(earlier) {
      return [...earlier, call]
    })
  }

  function changeState(downloadId: string, state: Download['state']) {
    setDownloads(function changeOne(earlier) {
      return earlier.map(function withState(download) {
        if (download.id != downloadId) {
          return download
        }

        return { ...download, state }
      })
    })
  }

  return (
    <View>
      <DownloadList
        downloads={downloads}
        freeBytes={freeBytes}
        onContinue={function goOn(downloadId) {
          remember(`continue ${downloadId}`)
          changeState(downloadId, 'waiting')
        }}
        onOpen={function open(downloadId) {
          remember(`open ${downloadId}`)
        }}
        onPause={function pause(downloadId) {
          remember(`pause ${downloadId}`)
          changeState(downloadId, 'paused')
        }}
        onRemove={function remove(downloadId) {
          remember(`remove ${downloadId}`)
          setDownloads(function removeOne(earlier) {
            return earlier.filter(function isAnother(download) {
              return download.id != downloadId
            })
          })
        }}
        onRetry={function retry(downloadId) {
          remember(`retry ${downloadId}`)
        }}
      />
      <Pressable
        accessibilityRole="button"
        onPress={function failAgain() {
          changeState(film.id, 'failed')
        }}
      >
        <Text>Fail again</Text>
      </Pressable>
      <Text>{`Calls: ${calls.join(', ')}`}</Text>
    </View>
  )
}

const meta = {
  title: 'Download list',
  component: ListStage,
  args: { start: [map, guide, film] },
} satisfies Meta<typeof ListStage>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pauseAndGoOn({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('62 MB of 140 MB')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: 'Pause, Audio guide' }),
  )
  await expect(canvas.getByText('Paused')).toBeVisible()
  await wait(LONGER_THAN_A_DOUBLE_TAP)

  await userEvent.click(
    canvas.getByRole('button', { name: 'Continue, Audio guide' }),
  )
  await expect(
    canvas.getByText('Calls: pause guide, continue guide'),
  ).toBeVisible()
}

async function pauseAll({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pause all' }))

  await expect(canvas.getByText('Calls: pause guide, pause film')).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Pause all' })).toBeNull()

  await wait(LONGER_THAN_A_DOUBLE_TAP)
  await userEvent.click(canvas.getByRole('button', { name: 'Continue all' }))
  await expect(canvas.getByRole('button', { name: 'Pause all' })).toBeVisible()
}

// A busy phone hands over two waiting presses before it draws the first one.
async function retryOncePerFailure({ canvas, userEvent }: PlayStep) {
  const retry = canvas.getByRole('button', {
    name: 'Try again, Film of the coast',
  })

  retry.click()
  retry.click()

  await expect(await canvas.findByText('Calls: retry film')).toBeVisible()
  await expect(retry).toHaveAttribute('aria-disabled', 'true')

  await wait(LONGER_THAN_A_DOUBLE_TAP)
  await userEvent.click(canvas.getByText('Fail again'))
  await userEvent.click(retry)
  await expect(canvas.getByText('Calls: retry film, retry film')).toBeVisible()
}

// The next row slides under the finger as soon as the first one is gone.
async function removeOneWithADoubleTap({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Remove, Walking map' }),
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Remove, Audio guide' }),
  )
  await expect(canvas.getByText('Calls: remove map')).toBeVisible()

  await wait(LONGER_THAN_A_DOUBLE_TAP)
  await userEvent.click(
    canvas.getByRole('button', { name: 'Remove, Audio guide' }),
  )
  await expect(
    canvas.getByText('Calls: remove map, remove guide'),
  ).toBeVisible()
}

// "Continue all" comes to the same place at once.
async function pauseAllWithADoubleTap({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pause all' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Continue all' }))

  await expect(canvas.getByText('Calls: pause guide, pause film')).toBeVisible()
}

async function openOnlyWhatIsHere({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Open, Walking map, 48 MB' }),
  )
  await expect(canvas.getByText('Calls: open map')).toBeVisible()
  await expect(
    canvas.queryByRole('button', {
      name: 'Open, Audio guide, 62 MB of 140 MB',
    }),
  ).toBeNull()
}

async function offerNothingWithoutAConnection({ canvas }: PlayStep) {
  await expect(canvas.getByText('Waits for a connection')).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: 'Continue, Film of the coast' }),
  ).toBeNull()
  await expect(
    canvas.getByRole('button', { name: 'Remove, Film of the coast' }),
  ).toBeVisible()
}

async function sayWhatDoesNotFit({ canvas }: PlayStep) {
  await expect(canvas.getByText('110 MB used')).toBeVisible()
  await expect(canvas.getByText('488 MB to come')).toBeVisible()
  await expect(canvas.getByText('300 MB free')).toBeVisible()
  await expect(canvas.getByText('Make room for 188 MB more')).toBeVisible()
}

async function showLongListsInParts({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getAllByRole('listitem')).toHaveLength(30)

  await userEvent.click(canvas.getByRole('button', { name: 'Show more' }))
  await expect(canvas.getAllByRole('listitem')).toHaveLength(60)
  await expect(canvas.queryByRole('button', { name: 'Show more' })).toBeNull()
}

export const ADownloadPausesAndGoesOn: Story = { play: pauseAndGoOn }

export const PauseAllStopsEveryOneThatRuns: Story = { play: pauseAll }

export const ADoubleTapRemovesOneFile: Story = { play: removeOneWithADoubleTap }

export const ADoubleTapOnPauseAllOnlyPauses: Story = {
  play: pauseAllWithADoubleTap,
}

export const AFailedDownloadIsRetriedOnce: Story = {
  args: { start: [failedFilm] },
  play: retryOncePerFailure,
}

export const OnlyAFileThatIsHereOpens: Story = { play: openOnlyWhatIsHere }

export const NoButtonWhereItWouldNotHelp: Story = {
  args: { start: [offlineFilm] },
  play: offerNothingWithoutAConnection,
}

export const TooLittleSpaceIsSaidBeforeThePhoneIsFull: Story = {
  args: { freeBytes: 300_000_000 },
  play: sayWhatDoesNotFit,
}

export const ALongListComesInParts: Story = {
  args: { start: chapters },
  play: showLongListsInParts,
}

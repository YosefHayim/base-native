import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Animated, View } from 'react-native'
import { expect, fn, spyOn, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { DesignProvider } from 'touchmade/design-provider'
import {
  FlyingProgress,
  FlyingProgressStart,
  FlyingProgressTarget,
  type ProgressJob,
} from 'touchmade/flying-progress'
import { Text } from 'touchmade/text'

const vibrate = fn()
const openExports = fn()

const film: ProgressJob = {
  id: 'film',
  name: 'Film',
  startId: 'export',
  status: 'running',
  progress: 0.5,
}
const failedFilm: ProgressJob = { ...film, status: 'failed' }
const poster: ProgressJob = {
  id: 'poster',
  name: 'Poster',
  status: 'running',
  progress: 0.5,
}

// A screen without a height of its own, where everything can change.
function ChangingScreen() {
  const [jobs, setJobs] = useState<ProgressJob[]>([])
  const [rows, setRows] = useState<string[]>([])
  const [isShown, setIsShown] = useState(true)

  function startFilm() {
    setJobs([film])
  }

  function failFilm() {
    setJobs([failedFilm])
  }

  function failBesideAPoster() {
    setJobs([failedFilm, poster])
  }

  function addRow() {
    setRows([...rows, `Row ${rows.length + 1}`])
  }

  function toggleParts() {
    setIsShown(isShown == false)
  }

  return (
    <DesignProvider vibrate={vibrate}>
      <FlyingProgress jobs={jobs} onRetry={startFilm}>
        {rows.map(function showRow(row) {
          return <Text key={row}>{row}</Text>
        })}

        {isShown && (
          <View>
            <FlyingProgressStart id="export">
              <Button entrance="none" label="Export" onPress={startFilm} />
            </FlyingProgressStart>
            <FlyingProgressTarget
              icon="folder"
              label="Exports"
              onPress={openExports}
            />
          </View>
        )}
      </FlyingProgress>

      <Button label="Fail" onPress={failFilm} />
      <Button label="Fail beside a poster" onPress={failBesideAPoster} />
      <Button label="Add a row" onPress={addRow} />
      <Button label="Hide or show" onPress={toggleParts} />
    </DesignProvider>
  )
}

const meta = {
  title: 'Flying progress on a changing screen',
  component: ChangingScreen,
  beforeEach: function forgetCalls() {
    vibrate.mockClear()
    openExports.mockClear()
  },
} satisfies Meta<typeof ChangingScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function press({ canvas, userEvent }: PlayStep, name: string) {
  await userEvent.click(canvas.getByRole('button', { name }))
}

async function isCaughtOnlyOnce(step: PlayStep) {
  const { canvas } = step
  const springs = spyOn(Animated, 'spring')

  await press(step, 'Export')
  await canvas.findByRole('button', { name: /^Exports, 1 in progress/ })
  await waitFor(function isCaught() {
    expect(vibrate).toHaveBeenCalledWith('tick')
  })

  await press(step, 'Hide or show')
  expect(canvas.queryByRole('button', { name: /^Exports/ })).toBeNull()

  vibrate.mockClear()
  springs.mockClear()
  await press(step, 'Hide or show')
  await canvas.findByRole('button', { name: /^Exports, 1 in progress/ })

  expect(vibrate).not.toHaveBeenCalled()

  // The springs of the button and of the target. Other parts have none of 0.
  const movesBack = springs.mock.calls.filter(function goesToRest([, plan]) {
    return plan.stiffness == 260 || plan.stiffness == 300
  })

  expect(movesBack).toHaveLength(0)
  springs.mockRestore()
}

async function keepsFlyingWhenTheScreenGrows(step: PlayStep) {
  const { canvas } = step

  // A test takes no time to move, so this holds the ring in the air.
  const flight = spyOn(Animated, 'sequence').mockReturnValue({
    start: fn(),
    stop: fn(),
    reset: fn(),
  } as unknown as Animated.CompositeAnimation)

  await press(step, 'Export')
  const ring = await canvas.findByTestId('flying-ring')
  const topBefore = ring.getBoundingClientRect().top

  await press(step, 'Add a row')

  // It has looked again where its button and its target are.
  await waitFor(function hasMovedAlong() {
    expect(ring.getBoundingClientRect().top).not.toBe(topBefore)
  })
  await expect(ring).toBeInTheDocument()

  await press(step, 'Hide or show')
  await waitFor(function hasNowhereToFly() {
    expect(canvas.queryByTestId('flying-ring')).toBeNull()
  })

  flight.mockRestore()
}

async function saysASecondFailure(step: PlayStep) {
  const { canvas, canvasElement } = step
  const sentences: string[] = []
  const watcher = new MutationObserver(function hearNews(changes) {
    for (const { target } of changes) {
      const region = target.parentElement?.closest('[aria-live]') ?? target

      if (region.textContent == 'Film failed') {
        sentences.push(region.textContent)
      }
    }
  })

  await press(step, 'Export')
  watcher.observe(canvasElement, {
    characterData: true,
    childList: true,
    subtree: true,
  })
  await press(step, 'Fail')
  await waitFor(function isSaid() {
    expect(sentences).toHaveLength(1)
  })

  await press(step, 'Exports, 1 failed')
  await canvas.findByRole('button', { name: /^Exports, 1 in progress/ })
  await press(step, 'Fail')
  await waitFor(function isSaidAgain() {
    expect(sentences).toHaveLength(2)
  })
  watcher.disconnect()
}

async function opensWhileOthersRun(step: PlayStep) {
  const { canvas } = step

  await press(step, 'Fail beside a poster')
  await press(step, 'Exports, 1 in progress, 50%, 1 failed')

  await expect(openExports).toHaveBeenCalledTimes(1)
  await expect(
    canvas.getByRole('button', {
      name: 'Exports, 1 in progress, 50%, 1 failed',
    }),
  ).toBeVisible()
}

export const CaughtOnlyOnce: Story = { play: isCaughtOnlyOnce }

export const KeepsFlyingWhenTheScreenGrows: Story = {
  play: keepsFlyingWhenTheScreenGrows,
}

export const SaysASecondFailure: Story = { play: saysASecondFailure }

export const OpensWhileOthersRun: Story = { play: opensWhileOthersRun }

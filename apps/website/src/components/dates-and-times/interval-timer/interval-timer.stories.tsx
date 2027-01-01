import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { IntervalTimer } from 'touchmade/interval-timer'

const clock = { milliseconds: 0 }

function readClock() {
  return clock.milliseconds
}

const meta = {
  title: 'Interval timer',
  component: IntervalTimer,
  args: {
    clock: readClock,
    entrance: 'none',
    onFinish: fn(),
    onStepChange: fn(),
    prepare: 10,
    rest: 20,
    rounds: 2,
    work: 40,
  },
} satisfies Meta<typeof IntervalTimer>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function press({ canvas, userEvent }: PlayStep, name: string) {
  await userEvent.click(canvas.getByRole('button', { name }))
}

// A phone stops the app in the background, and tells it when it is back.
function sleepFor(seconds: number) {
  clock.milliseconds += seconds * 1000
  document.dispatchEvent(new Event('visibilitychange'))
}

async function comeBackAfterAMinute(step: PlayStep) {
  const { args, canvas } = step

  await expect(canvas.getByText('Get ready')).toBeVisible()
  await press(step, 'Start')

  sleepFor(65)

  await expect(await canvas.findByText('Rest')).toBeVisible()
  await expect(canvas.getByText('5')).toBeVisible()
  await expect(canvas.getByText('Next: Work, 0:40')).toBeVisible()
  await waitFor(async function expectTheAppToKnow() {
    await expect(args.onStepChange).toHaveBeenLastCalledWith(
      { kind: 'rest', seconds: 20 },
      2,
    )
  })

  sleepFor(60)

  await expect(await canvas.findByText('Done')).toBeVisible()
  await waitFor(async function expectOneEnd() {
    await expect(args.onFinish).toHaveBeenCalledTimes(1)
  })

  await press(step, 'Start over')
  await expect(canvas.getByText('Get ready')).toBeVisible()
}

async function pauseAndSkip(step: PlayStep) {
  const { canvas } = step

  await press(step, 'Start')
  sleepFor(4)
  await expect(await canvas.findByText('6')).toBeVisible()

  await press(step, 'Pause')
  sleepFor(30)
  await expect(canvas.getByText('Paused')).toBeVisible()
  await expect(canvas.getByText('6')).toBeVisible()

  await press(step, 'Skip to the next step')
  await expect(canvas.getByText('40')).toBeVisible()
  await expect(canvas.getByText('1:40 left')).toBeVisible()

  await press(step, 'Back to the start of this step')
  await waitFor(async function expectTheStart() {
    await expect(canvas.getByText('Get ready')).toBeVisible()
  })
}

export const RunningInTheBackground: Story = {
  play: comeBackAfterAMinute,
}

export const PausingAndSkipping: Story = {
  play: pauseAndSkip,
}

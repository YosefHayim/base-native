import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/wave-progress.json'
import { WaveProgressShowcase } from '@/examples/feedback/wave-progress-showcase'

const meta = {
  title: 'Wave progress',
  component: WaveProgressShowcase,
} satisfies Meta<typeof WaveProgressShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function measureWaveHeight(line: HTMLElement): number {
  const wave = line.querySelector('path')

  if (wave == null) {
    return 0
  }

  return wave.getBoundingClientRect().height
}

async function pauseAndGoOn({ canvas, userEvent }: PlayStep) {
  const line = canvas.getByRole('progressbar', { name: copy.showcaseFile })

  await waitFor(async function waves() {
    await expect(measureWaveHeight(line)).toBeGreaterThan(8)
  })

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcasePause }),
  )

  await waitFor(async function liesFlat() {
    await expect(measureWaveHeight(line)).toBeLessThan(1)
  })
  await expect(line).toHaveAttribute('aria-valuetext', 'Paused')

  const shareAtRest = line.getAttribute('aria-valuenow')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseResume }),
  )

  await waitFor(async function goesOn() {
    await expect(line.getAttribute('aria-valuenow')).not.toBe(shareAtRest)
  })
}

export const FlatWhilePaused: Story = {
  play: pauseAndGoOn,
}

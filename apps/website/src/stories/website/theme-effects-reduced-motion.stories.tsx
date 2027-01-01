import type { Meta, StoryObj } from '@storybook/react-native'
import { AccessibilityInfo } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'
import { ThemeToggleShowcase } from '@/components/theme/theme-toggle/showcase'
import copy from '@/components/theme/theme-toggle/words.json'
import { wait } from '@/stories/steps/wait'

const longerThanOneMovement = 2000

const meta = {
  title: 'Theme effects with reduced motion',
  component: ThemeToggleShowcase,
  // The controls ask the phone only once, so this story has a file of its own.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof ThemeToggleShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function standStillHalfway({ canvas }: PlayStep) {
  const box = await canvas.findByRole('button', {
    name: `${copy.showcaseWay} fade`,
  })

  // Only a box in view would move.
  box.scrollIntoView()

  const darkPage = box.querySelector('[data-theme-scope=dark]')?.parentElement

  await waitFor(function reachHalfway() {
    return expect(darkPage?.style.opacity).toBe('0.5')
  })

  await wait(longerThanOneMovement)

  await expect(darkPage?.style.opacity).toBe('0.5')
  await expect(
    canvas.queryByRole('button', { name: copy.showcasePause }),
  ).toBeNull()
}

export const EveryBoxStandsStillHalfway: Story = { play: standStillHalfway }

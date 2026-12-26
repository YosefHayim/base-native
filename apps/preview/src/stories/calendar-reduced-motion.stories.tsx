import type { Meta, StoryObj } from '@storybook/react-native'
import { Calendar } from 'base-native/calendar'
import { AccessibilityInfo } from 'react-native'
import { expect, spyOn } from 'storybook/test'

const settingArrivesWithin = 100

const meta = {
  title: 'Calendar with reduced motion',
  component: CalmCalendar,
  // The controls ask the phone only once, so this story has a file of its own.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof CalmCalendar>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function CalmCalendar() {
  return <Calendar entrance="none" defaultMonth={new Date(2027, 4, 1)} />
}

async function changeAtOnce({ canvas, canvasElement }: PlayStep) {
  await new Promise(function waitForSetting(resolve) {
    setTimeout(resolve, settingArrivesWithin)
  })

  canvas.getByRole('button', { name: 'May 2027, Choose a month' }).click()
  await Promise.resolve()

  // A movement would still show the days here, and the months half faded.
  const leavingDays = canvasElement.querySelectorAll(
    '[aria-hidden="true"] [role="button"]',
  )

  const may = canvas.getByRole('button', { name: 'May 2027' })
  const monthsPage = may.closest('[style*="opacity"]')

  expect(leavingDays).toHaveLength(0)
  expect(monthsPage).toHaveStyle({ opacity: '1' })
}

export const ChangesAtOnce: Story = { play: changeAtOnce }

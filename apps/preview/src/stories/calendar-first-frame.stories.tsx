import type { Meta, StoryObj } from '@storybook/react-native'
import { Calendar } from 'base-native/calendar'
import { flushSync } from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, waitFor } from 'storybook/test'

const meta = {
  title: 'Calendar at its first frame',
  component: TodayCalendar,
} satisfies Meta<typeof TodayCalendar>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function TodayCalendar() {
  return <Calendar entrance="none" showToday />
}

// A day has its number, and today has a mark beside it.
function countPartsOfToday(page: Element) {
  const today = new Date().toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const todayButton = page.querySelector(`[aria-label="${today}"]`)

  if (todayButton == null) {
    return 0
  }

  return todayButton.childElementCount
}

function measurePlaces(page: Element) {
  const frame = page.querySelectorAll(
    '[aria-label="Previous month"], [aria-label="Next month"], [aria-label="Today"]',
  )
  const places = [page, ...frame].map(function toPlace(part) {
    const { left, top, width, height } = part.getBoundingClientRect()

    return { left, top, width, height }
  })

  return places
}

// Drawn only on the device, as in an app on a phone. flushSync comes back after
// the first drawing, so nothing had time to follow.
function markTodayAtOnce({ canvasElement }: PlayStep) {
  const app = document.createElement('div')

  canvasElement.append(app)
  const root = createRoot(app)

  flushSync(function drawOnce() {
    root.render(<TodayCalendar />)
  })

  expect(countPartsOfToday(app)).toBe(2)

  root.unmount()
  app.remove()
}

// The page as it was built, and the same page once it is alive.
async function keepPlaces({ canvasElement }: PlayStep) {
  const page = document.createElement('div')
  const problems: unknown[] = []

  page.innerHTML = renderToStaticMarkup(<TodayCalendar />)
  canvasElement.append(page)

  const builtPlaces = measurePlaces(page)

  expect(builtPlaces).toHaveLength(4)
  expect(countPartsOfToday(page)).toBe(0)

  const root = hydrateRoot(page, <TodayCalendar />, {
    onRecoverableError: function rememberProblem(problem) {
      problems.push(problem)
    },
  })

  await waitFor(function seeToday() {
    expect(countPartsOfToday(page)).toBe(2)
  })

  expect(problems).toHaveLength(0)
  expect(measurePlaces(page)).toEqual(builtPlaces)

  root.unmount()
  page.remove()
}

export const MarksTodayAtOnce: Story = { play: markTodayAtOnce }

export const KeepsItsPlaces: Story = { play: keepPlaces }

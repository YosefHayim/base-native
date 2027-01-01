import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { ThinkingTrail } from 'touchmade/thinking-trail'

import copy from '@/copy/thinking-trail.json'
import { ThinkingTrailExamples } from '@/examples/ai/thinking-trail-examples'
import { ThinkingTrailShowcase } from '@/examples/ai/thinking-trail-showcase'

const meta = {
  title: 'Thinking trail',
  component: ThinkingTrailShowcase,
} satisfies Meta<typeof ThinkingTrailShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

const WHOLE_RUN = { timeout: 12_000 }

function findDoneHeading(canvas: Canvas) {
  return canvas.findByRole(
    'button',
    { name: copy.showcaseDone, expanded: false },
    WHOLE_RUN,
  )
}

async function workFoldAndOpen({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: copy.workingLabel, expanded: true }),
  ).toBeVisible()

  const heading = await findDoneHeading(canvas)

  await expect(canvas.queryAllByRole('listitem')).toHaveLength(0)
  await expect(canvas.getByText(copy.showcaseAnswerTitle)).toBeInTheDocument()

  await waitFor(function expectFoldedHeight() {
    const lastWords = canvas.getByText(copy.showcaseWriteNote)
    const lastWindow = lastWords.closest('[role=listitem]')

    expect(lastWindow?.getBoundingClientRect().height).toBe(0)
  })

  heading.focus()
  await userEvent.keyboard('{Enter}')

  await expect(heading).toHaveAttribute('aria-expanded', 'true')
  await expect(canvas.getAllByRole('listitem')).toHaveLength(5)
  await waitFor(function expectReadableSteps() {
    expect(canvas.getByText(copy.showcaseCheckNote)).toBeVisible()
  })
}

async function runTwice({ canvas, userEvent }: PlayStep) {
  await findDoneHeading(canvas)

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAgain }),
  )

  await expect(canvas.getAllByRole('listitem')).toHaveLength(1)
  await expect(canvas.getByText(copy.showcaseSearching)).toBeInTheDocument()

  await findDoneHeading(canvas)
}

async function readEveryEnd({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: copy.failedDone, expanded: true }),
  ).toBeVisible()
  await expect(canvas.getByText(copy.failedRunNote)).toBeVisible()
  await expect(canvas.getByText(copy.failedLabel)).toBeVisible()

  await expect(
    canvas.getByRole('button', { name: copy.foldedDone, expanded: false }),
  ).toBeVisible()
}

async function followFoldedWork({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: copy.planRun, expanded: false }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('img', { name: copy.waitingLabel }),
  ).toBeInTheDocument()
}

// The folded line reads from the right: signs first, then the words.
async function findSignsAtTheReadingStart({ canvas }: PlayStep) {
  const heading = canvas.getByRole('button', { name: copy.foldedDone })
  const words = canvas.getAllByText(copy.foldedDone)[0]
  const steps = canvas.getAllByRole('listitem', { hidden: true })

  await waitFor(function expectSignsRightOfTheWords() {
    const headingBox = heading.getBoundingClientRect()
    const wordsBox = words?.getBoundingClientRect()

    for (const step of steps) {
      const signBox = step.lastElementChild?.getBoundingClientRect()

      expect(signBox?.right).toBeLessThanOrEqual(headingBox.right)
      expect(signBox?.left).toBeGreaterThanOrEqual(wordsBox?.right ?? Infinity)
      expect(signBox?.top).toBeGreaterThanOrEqual(headingBox.top)
      expect(signBox?.bottom).toBeLessThanOrEqual(headingBox.bottom)
    }
  })
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <ThinkingTrail
        doneLabel={copy.foldedDone}
        steps={[
          { id: 'a', kind: 'search', title: copy.foldedSearch, state: 'done' },
          { id: 'b', kind: 'read', title: copy.foldedRead, state: 'done' },
          { id: 'c', kind: 'write', title: copy.foldedWrite, state: 'done' },
        ]}
      />
    </DirectionProvider>
  )
}

function showPreview() {
  return <ThinkingTrailExamples />
}

export const FoldsWhenDoneAndOpensAgain: Story = {
  play: workFoldAndOpen,
}

export const RunsAgain: Story = {
  play: runTwice,
}

export const FoldsRightToLeft: Story = {
  render: showRightToLeft,
  play: findSignsAtTheReadingStart,
}

export const StaysOpenAfterFailure: Story = {
  render: showPreview,
  play: readEveryEnd,
}

export const FoldedTrailShowsTheRunningStep: Story = {
  render: showPreview,
  play: followFoldedWork,
}

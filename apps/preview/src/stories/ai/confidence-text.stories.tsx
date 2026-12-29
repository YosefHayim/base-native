import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { type ConfidencePart, ConfidenceText } from 'touchmade/confidence-text'

import copy from '@/copy/confidence-text.json'
import { ConfidenceTextExamples } from '@/examples/ai/confidence-text-examples'
import { ConfidenceTextShowcase } from '@/examples/ai/confidence-text-showcase'

const meta = {
  title: 'Confidence text',
  component: ConfidenceTextShowcase,
} satisfies Meta<typeof ConfidenceTextShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const noticeName = `${copy.showcaseNotice.text}, Less sure`
const checkedNoticeName = `${copy.showcaseNoticeChecked.text}, Fairly sure`
const paintingName = `${copy.showcasePainting.text}, A guess`

async function checkNotice({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: noticeName }))
  await waitFor(function seesReason() {
    expect(canvas.getByText(copy.showcaseNotice.reason)).toBeVisible()
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Check' }))

  await expect(
    canvas.getByRole('button', { name: checkedNoticeName }),
  ).toBeVisible()
  await expect(
    canvas.getByText(copy.showcaseNoticeChecked.reason),
  ).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Check' })).toBeNull()
}

async function openWithKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()

  const notice = canvas.getByRole('button', { name: noticeName })

  await expect(notice).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  await expect(notice).toHaveAttribute('aria-expanded', 'true')

  await userEvent.keyboard(' ')
  await expect(notice).toHaveAttribute('aria-expanded', 'false')
  await expect(canvas.queryByRole('button', { name: 'Check' })).toBeNull()
}

async function openOneAtATime({ canvas, userEvent }: PlayStep) {
  const notice = canvas.getByRole('button', { name: noticeName })
  const painting = canvas.getByRole('button', { name: paintingName })

  await userEvent.click(notice)
  await userEvent.click(painting)

  await expect(notice).toHaveAttribute('aria-expanded', 'false')
  await expect(painting).toHaveAttribute('aria-expanded', 'true')
  await expect(canvas.queryByText(copy.showcaseNotice.reason)).toBeNull()
}

async function dimSureWords({ canvas, userEvent }: PlayStep) {
  const filter = canvas.getByRole('switch', { name: 'Dim what is sure' })
  const sureWords = canvas.getByText(copy.showcaseStart.trim())
  const notice = canvas.getByRole('button', { name: noticeName })

  await userEvent.click(filter)
  await expect(filter).toBeChecked()

  await waitFor(function seesDimmedWords() {
    expect(Number(getComputedStyle(sureWords).opacity)).toBeLessThan(0.5)
  })
  await expect(getComputedStyle(notice).opacity).toBe('1')
}

function showPreview() {
  return <ConfidenceTextExamples />
}

async function findOpenReason({ canvas }: PlayStep) {
  await waitFor(function seesReason() {
    expect(canvas.getByText(copy.openPart.reason)).toBeVisible()
  })
}

const hebrewStart = 'כן. צריך להודיע לבעלת הדירה '
const hebrewPhrase = 'בערך חודשיים לפני שעוזבים את הדירה ברחוב הזה'

const hebrewAnswer: ConfidencePart[] = [
  { text: hebrewStart },
  { text: hebrewPhrase, confidence: 'guess' },
  { text: '.' },
]

const narrowText = { width: 260 }

function showHebrewAnswer() {
  return <ConfidenceText parts={hebrewAnswer} style={narrowText} />
}

async function findThreadsUnderWords({ canvas, canvasElement }: PlayStep) {
  const phrase = canvas.getByRole('button')
  // The space at the end of a Hebrew line is a small box of its own.
  const wordLines = [...phrase.getClientRects()].filter(
    function holdsWords(lineBox) {
      return lineBox.width > 10
    },
  )

  expect(wordLines.length).toBeGreaterThan(1)

  await waitFor(function seesThreads() {
    const threads = [...canvasElement.querySelectorAll('svg')]

    expect(threads).toHaveLength(wordLines.length)

    for (const [lineIndex, wordPlace] of wordLines.entries()) {
      const threadPlace = threads[lineIndex]?.getBoundingClientRect()

      expect(threadPlace?.left).toBeCloseTo(wordPlace.left, 0)
      expect(threadPlace?.right).toBeCloseTo(wordPlace.right, 0)
      expect(threadPlace?.top).toBeGreaterThanOrEqual(wordPlace.bottom - 2)
    }
  })
}

async function findHebrewAtTheRight({ canvas, canvasElement }: PlayStep) {
  // The words are there twice: to read, and unseen to place the threads.
  const firstWords = canvas.getAllByText(hebrewStart.trim())
  const filter = canvas.getByRole('switch')
  const text = canvasElement.querySelector('[dir=rtl]')
  const rightEdge = text?.getBoundingClientRect().right ?? 0

  expect(rightEdge).toBeGreaterThan(narrowText.width)
  expect(filter.getBoundingClientRect().right).toBeCloseTo(rightEdge, 0)

  for (const words of firstWords) {
    expect(words.getBoundingClientRect().right).toBeCloseTo(rightEdge, 0)
  }
}

export const HebrewStartsAtTheRight: Story = {
  render: showHebrewAnswer,
  play: findHebrewAtTheRight,
}

export const HebrewThreadsLieUnderTheirWords: Story = {
  render: showHebrewAnswer,
  play: findThreadsUnderWords,
}

export const CheckedPartBecomesSurer: Story = {
  play: checkNotice,
}

export const OpenedByKeyboard: Story = {
  play: openWithKeyboard,
}

export const OneReasonAtATime: Story = {
  play: openOneAtATime,
}

export const SureWordsDimmed: Story = {
  play: dimSureWords,
}

export const OpenFromTheStart: Story = {
  render: showPreview,
  play: findOpenReason,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { StoryViewer } from 'base-native/story-viewer'
import { expect, fn, screen, waitFor } from 'storybook/test'

import copy from '@/copy/story-viewer.json'
import { StoryViewerPreview } from '@/pages/story-viewer-preview'
import { StoryViewerShowcase } from '@/pages/story-viewer-showcase'

const meta = {
  title: 'Story viewer',
  component: StoryViewerShowcase,
} satisfies Meta<typeof StoryViewerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const { ines, paulo, marta } = copy.studio
const LONG_WAIT = { timeout: 4000 }

async function expectSlide(label: string) {
  await waitFor(function expectSpokenSlide() {
    expect(screen.getByText(label, { exact: false })).toBeInTheDocument()
  })
}

async function expectClosed() {
  await waitFor(function expectNoViewer() {
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
  }, LONG_WAIT)
}

async function watchToTheEnd({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Marta, New' }))
  await expectSlide(marta.kiln.label)

  const laterButton = screen.getByRole('button', { name: 'Next' })

  laterButton.click()
  await expectSlide(marta.table.label)

  laterButton.click()
  await expectClosed()
  await expect(
    canvas.getByRole('button', { name: 'Marta, Seen' }),
  ).toBeVisible()
}

async function goWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Paulo, New' }))
  await expectSlide(paulo.glazes.label)

  await userEvent.keyboard('{ArrowRight}')
  await expectSlide(paulo.dipped.label)

  await userEvent.keyboard('{ArrowRight}')
  await expectSlide(marta.kiln.label)

  // Back in the story before, it shows the slide where it was left.
  await userEvent.keyboard('{ArrowLeft}')
  await expectSlide(paulo.dipped.label)

  await userEvent.keyboard('{Escape}')
  await expectClosed()
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <StoryViewerShowcase />
    </DirectionProvider>
  )
}

async function goLeftToTheNextOne({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Paulo, New' }))
  await expect(await screen.findByRole('dialog')).toHaveAccessibleName('Paulo')

  await userEvent.keyboard('{ArrowLeft}')
  await expectSlide(paulo.dipped.label)

  await userEvent.keyboard('{Escape}')
  await expectClosed()
}

const tellClosed = fn()
const tellSeen = fn()

function showShortStory() {
  return (
    <StoryViewer
      defaultOpen
      onOpenChange={tellClosed}
      onSeen={tellSeen}
      stage="frame"
      stories={SHORT_STORIES}
    />
  )
}

async function moveOnByItself({ canvas, userEvent }: PlayStep) {
  tellClosed.mockClear()
  await userEvent.click(canvas.getByRole('button', { name: 'Pause' }))
  await new Promise(function waitLongerThanASlide(resolve) {
    setTimeout(resolve, 900)
  })
  await expect(tellClosed).not.toHaveBeenCalled()

  await userEvent.click(canvas.getByRole('button', { name: 'Play' }))
  await expectClosed()
  await expect(tellClosed).toHaveBeenCalledExactlyOnceWith(false)
  await expect(tellSeen).toHaveBeenLastCalledWith('second', 'short')
}

const SHORT_STORIES = [
  {
    id: 'short',
    name: ines.name,
    slides: [
      { id: 'first', label: ines.wheel.label, seconds: 0.6 },
      { id: 'second', label: ines.shelf.label, seconds: 0.6 },
    ],
  },
]

function showExamples() {
  return <StoryViewerPreview />
}

export const WatchToTheEnd: Story = { play: watchToTheEnd }

export const WithTheKeyboard: Story = { play: goWithTheKeyboard }

export const RightToLeftGoesOnToTheLeft: Story = {
  render: showRightToLeft,
  play: goLeftToTheNextOne,
}

export const MovesOnByItself: Story = {
  render: showShortStory,
  play: moveOnByItself,
}

export const Examples: Story = { render: showExamples }

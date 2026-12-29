import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { Button, type ButtonStatus } from 'touchmade/button'
import { DesignProvider } from 'touchmade/design-provider'
import { createLanguage } from 'touchmade/language'

import copy from '@/copy/button.json'

const german = createLanguage({
  locale: 'de',
  words: {
    shared: { tryAgain: 'Erneut versuchen' },
    button: { finished: 'Fertig' },
  },
})

interface NamedButtonProps {
  count?: number
  label: string
  status: ButtonStatus
}

function NamedButton({ count, label, status }: NamedButtonProps) {
  return (
    <Button
      count={count ?? null}
      failedReason={copy.deleteFailedReason}
      label={label}
      status={status}
    />
  )
}

function GermanButton(button: NamedButtonProps) {
  return (
    <DesignProvider language={german}>
      <NamedButton {...button} />
    </DesignProvider>
  )
}

const meta = {
  title: 'Name of a button',
  component: NamedButton,
  args: { label: copy.deleteLabel, status: 'idle' },
} satisfies Meta<typeof NamedButton>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readSeenShare(element: Element) {
  let seenShare = 1
  let parent: Element | null = element

  while (parent != null) {
    seenShare *= Number(getComputedStyle(parent).opacity)
    parent = parent.parentElement
  }

  return seenShare
}

// Voice control presses what a person reads aloud from the button.
function expectSeenAndNamed(words: string, name: string) {
  return async function findSeenWordsInName({ canvas }: PlayStep) {
    const button = await canvas.findByRole('button', { name })

    await waitFor(async function showsTheWords() {
      const seenWords = Array.from(button.querySelectorAll('[dir=auto]'))
        .filter(function isSeen(element) {
          return readSeenShare(element) > 0.9
        })
        .map(function readWords(element) {
          return element.textContent
        })

      await expect(seenWords).toContain(words)
    })
  }
}

export const FailedButtonIsNamedByWhatItShows: Story = {
  args: { status: 'failed' },
  play: expectSeenAndNamed('Try again', `Try again, ${copy.deleteLabel}`),
}

export const DoneButtonIsNamedByWhatItShows: Story = {
  args: { status: 'done' },
  play: expectSeenAndNamed('Done', `Done, ${copy.deleteLabel}`),
}

export const NameUsesTheLanguageOfTheApp: Story = {
  args: { status: 'failed' },
  render: GermanButton,
  play: expectSeenAndNamed(
    'Erneut versuchen',
    `Erneut versuchen, ${copy.deleteLabel}`,
  ),
}

export const DoneNameUsesTheLanguageOfTheApp: Story = {
  args: { status: 'done' },
  render: GermanButton,
  play: expectSeenAndNamed('Fertig', `Fertig, ${copy.deleteLabel}`),
}

export const NameKeepsTheCount: Story = {
  args: { count: 3, status: 'failed' },
  play: expectSeenAndNamed(
    'Try again',
    `Try again, ${copy.deleteLabel}, 3 unread`,
  ),
}

export const NameSaysTheSameWordsOnce: Story = {
  args: { label: 'Try again', status: 'failed' },
  play: expectSeenAndNamed('Try again', 'Try again'),
}

// A working button shows only a ring, so its label stays its name.
async function keepsItsLabel({ canvas }: PlayStep) {
  await expect(
    await canvas.findByRole('button', { name: copy.deleteLabel }),
  ).toHaveAttribute('aria-busy', 'true')
}

export const WorkingButtonKeepsItsName: Story = {
  args: { status: 'loading' },
  play: keepsItsLabel,
}

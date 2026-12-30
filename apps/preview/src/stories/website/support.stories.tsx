import type { Meta, StoryObj } from '@storybook/react-native'
import { useLayoutEffect, useState } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import {
  forgetSupport,
  LONGEST_ARRIVAL,
  MADE_UP_PAGE,
  waitForTwoMoreLooks,
  writeSupportPage,
} from '@/stories/steps/support-visit'
import { ArrivingSupport } from '@/support/arriving-support'
import { copiedComponents } from '@/support/copied-components'
import { SupportInvitation } from '@/support/invitation'
import { supportWords } from '@/support/words'

const words = supportWords.ltr

type TextDirection = 'ltr' | 'rtl'

interface SupportStoryProps {
  direction: TextDirection
  theme: 'light' | 'dark'
}

const meta = {
  title: 'Support',
  component: InvitationAtOnce,
  args: { direction: 'ltr', theme: 'light' },
  argTypes: {
    direction: { control: 'select', options: ['ltr', 'rtl'] },
    theme: { control: 'select', options: ['light', 'dark'] },
  },
  beforeEach: forgetSupport,
} satisfies Meta<typeof InvitationAtOnce>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function InvitationAtOnce({ direction, theme }: SupportStoryProps) {
  const [isOpen, setIsOpen] = useState(true)

  useLayoutEffect(
    function showTheme() {
      const page = document.documentElement
      const themeBefore = page.getAttribute('data-theme')

      page.setAttribute('data-theme', theme)

      return function showThemeBefore() {
        if (themeBefore == null) {
          page.removeAttribute('data-theme')

          return
        }

        page.setAttribute('data-theme', themeBefore)
      }
    },
    [theme],
  )

  function openAgain() {
    setIsOpen(true)
  }

  function takeAway() {
    setIsOpen(false)
  }

  return (
    <DirectionProvider direction={direction}>
      <div dir={direction}>
        <Pressable role="button" onPress={openAgain}>
          <Text style={styles.words}>Play it again</Text>
        </Pressable>
        <div aria-live="polite" className="support">
          {isOpen && (
            <SupportInvitation
              copiedCount={3}
              supportPage={MADE_UP_PAGE}
              onGone={takeAway}
            />
          )}
        </div>
      </div>
    </DirectionProvider>
  )
}

// Hebrew and the dark theme are controls of the story. A phone of 390 is a
// narrow window, and less motion is a setting of the device.
export const Latte: Story = {}

function findSupportLink(canvas: PlayStep['canvas']) {
  return canvas.queryByRole('link', { name: words.support })
}

function waitUntilGone(canvas: PlayStep['canvas']) {
  return waitFor(function isGone() {
    expect(findSupportLink(canvas)).toBeNull()
  }, LONGEST_ARRIVAL)
}

export const ClosesWithItsButton: Story = {
  async play({ canvas, userEvent }) {
    const link = await canvas.findByRole('link', { name: words.support })

    await expect(link).toHaveAttribute('href', MADE_UP_PAGE)
    await userEvent.click(canvas.getByRole('button', { name: words.close }))
    await waitUntilGone(canvas)
  },
}

export const ClosesWithEscape: Story = {
  async play({ canvas, userEvent }) {
    await canvas.findByRole('link', { name: words.support })
    await userEvent.keyboard('{Escape}')
    await waitUntilGone(canvas)
  },
}

// The visitor went on working after the invitation came, and only then walked
// into it with the keyboard.
export const ClosingGoesBackToTheLastPlace: Story = {
  async play({ canvas, userEvent }) {
    const lastPlace = canvas.getByRole('button', { name: 'Play it again' })
    const closeButton = await canvas.findByRole('button', { name: words.close })

    lastPlace.focus()
    closeButton.focus()
    await userEvent.keyboard('{Enter}')
    await expect(lastPlace).toHaveFocus()
  },
}

interface WebsiteStoryProps {
  hasCookieQuestion: boolean
}

// The website around it: components are copied, and the cookie banner can be
// open.
function WebsiteWithCopies({ hasCookieQuestion }: WebsiteStoryProps) {
  const [isAsking, setIsAsking] = useState(hasCookieQuestion)

  function copyThreeComponents() {
    copiedComponents.note('/components/button')
    copiedComponents.note('/components/calendar')
    copiedComponents.note('/components/sheet')
  }

  function answerCookies() {
    setIsAsking(false)
  }

  return (
    <>
      <Pressable role="button" onPress={copyThreeComponents}>
        <Text>Copy three components</Text>
      </Pressable>
      {isAsking && (
        <div className="consent-card">
          <Pressable role="button" onPress={answerCookies}>
            <Text>Answer about cookies</Text>
          </Pressable>
        </div>
      )}
      <ArrivingSupport supportPage={MADE_UP_PAGE} />
    </>
  )
}

export const ComesAfterCopyingAndTheCookieAnswer: Story = {
  beforeEach() {
    return writeSupportPage(MADE_UP_PAGE)
  },
  render() {
    return <WebsiteWithCopies hasCookieQuestion={true} />
  },
  async play({ canvas, userEvent }) {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Copy three components' }),
    )
    await waitForTwoMoreLooks()
    await expect(findSupportLink(canvas)).toBeNull()

    await userEvent.click(
      canvas.getByRole('button', { name: 'Answer about cookies' }),
    )
    await canvas.findByRole('link', { name: words.support }, LONGEST_ARRIVAL)

    await userEvent.click(canvas.getByRole('button', { name: words.close }))
    await waitUntilGone(canvas)
    await waitForTwoMoreLooks()
    await expect(findSupportLink(canvas)).toBeNull()
  },
}

const styles = StyleSheet.create({
  words: {
    color: design.foreground,
    fontSize: 14,
  },
})

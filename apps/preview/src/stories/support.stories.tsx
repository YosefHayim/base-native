import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, spyOn, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'

import { docsColors } from '@/docs/docs-colors'
import { readThemeMode, storeThemeMode } from '@/docs/theme-document'
import { ArrivingSupport } from '@/support/arriving-support'
import { copiedComponents } from '@/support/copied-components'
import { SupportInvitation } from '@/support/invitation'
import type { SupportLook } from '@/support/support-look'
import { SUPPORT_PAGE_NAME } from '@/support/support-page'
import { supportWords } from '@/support/words'

const words = supportWords.ltr
const MADE_UP_PAGE = 'https://github.com/sponsors/made-up-for-this-story'
const LONGEST_ARRIVAL = { timeout: 6000 }

type TextDirection = 'ltr' | 'rtl'

interface SupportStoryProps {
  look: SupportLook
  direction: TextDirection
}

const meta = {
  title: 'Support',
  component: InvitationAtOnce,
  args: { look: 'receipt', direction: 'ltr' },
  argTypes: {
    look: { control: 'select', options: ['receipt', 'latte', 'jar'] },
    direction: { control: 'select', options: ['ltr', 'rtl'] },
  },
  beforeEach: forgetSupport,
} satisfies Meta<typeof InvitationAtOnce>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function forgetSupport() {
  window.localStorage.removeItem('touchmade-support-asked-at')
}

function InvitationAtOnce({ look, direction }: SupportStoryProps) {
  const [isOpen, setIsOpen] = useState(true)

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
          <Text style={looks.words}>Play it again</Text>
        </Pressable>
        <div aria-live="polite" className="support">
          {isOpen && (
            <SupportInvitation
              copiedNames={['button', 'calendar', 'sheet']}
              look={look}
              supportPage={MADE_UP_PAGE}
              onGone={takeAway}
            />
          )}
        </div>
      </div>
    </DirectionProvider>
  )
}

export const Receipt: Story = {}

export const Latte: Story = {
  args: { look: 'latte' },
}

export const Jar: Story = {
  args: { look: 'jar' },
}

const threeLooks: readonly { look: SupportLook; name: string }[] = [
  { look: 'receipt', name: '1. The receipt' },
  { look: 'latte', name: '2. The latte' },
  { look: 'jar', name: '3. The jar' },
]

// All three beside each other, to choose one of them.
function CompareLooks() {
  const [direction, setDirection] = useState<TextDirection>('ltr')
  const [timesPlayed, setTimesPlayed] = useState(1)

  function playAllAgain() {
    setTimesPlayed(timesPlayed + 1)
  }

  function switchTheme() {
    if (readThemeMode() == 'dark') {
      storeThemeMode('light')

      return
    }

    storeThemeMode('dark')
  }

  function switchDirection() {
    if (direction == 'ltr') {
      setDirection('rtl')

      return
    }

    setDirection('ltr')
  }

  return (
    <View style={looks.compare}>
      <View style={looks.buttons}>
        <CompareButton label="Play all three again" onPress={playAllAgain} />
        <CompareButton label="Light or dark" onPress={switchTheme} />
        <CompareButton label="English or Hebrew" onPress={switchDirection} />
      </View>
      <View style={looks.stands}>
        {threeLooks.map(function showLook({ look, name }) {
          return (
            <View key={look} style={looks.stand}>
              <Text style={looks.name}>{name}</Text>
              <InvitationAtOnce
                direction={direction}
                key={timesPlayed}
                look={look}
              />
            </View>
          )
        })}
      </View>
    </View>
  )
}

interface CompareButtonProps {
  label: string
  onPress: () => void
}

function CompareButton({ label, onPress }: CompareButtonProps) {
  return (
    <Pressable role="button" style={looks.button} onPress={onPress}>
      <Text style={looks.words}>{label}</Text>
    </Pressable>
  )
}

export const AllThree: Story = {
  render: CompareLooks,
}

function findSupportLink(canvas: PlayStep['canvas']) {
  return canvas.queryByRole('link', { name: words.support })
}

function waitUntilGone(canvas: PlayStep['canvas']) {
  return waitFor(function isGone() {
    expect(findSupportLink(canvas)).toBeNull()
  })
}

// The website looks for the cookie question every time it may invite somebody.
// After two more looks it would have come.
async function waitForTwoMoreLooks() {
  const lookOnPage = spyOn(document, 'querySelector')

  await waitFor(function hasLookedTwice() {
    const looks = lookOnPage.mock.calls.filter(function isForCookies([part]) {
      return part == '.consent-card'
    })

    expect(looks.length).toBeGreaterThanOrEqual(2)
  }, LONGEST_ARRIVAL)

  lookOnPage.mockRestore()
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
  args: { look: 'latte' },
  async play({ canvas, userEvent }) {
    await canvas.findByRole('link', { name: words.support })
    await userEvent.keyboard('{Escape}')
    await waitUntilGone(canvas)
  },
}

export const CoinInTheJarOpensThePage: Story = {
  args: { look: 'jar' },
  async play({ canvas, canvasElement }) {
    const openPage = spyOn(window, 'open').mockReturnValue(null)

    // The browser only follows a pointer that is really there.
    spyOn(Element.prototype, 'setPointerCapture').mockImplementation(
      function followMadeUpPointer() {},
    )

    const coin = await waitFor(function findWaitingCoin() {
      const waitingCoin = canvasElement.querySelector('.jar-coin-to-take')

      if (waitingCoin == null) {
        throw new Error('The coin is still rolling')
      }

      return waitingCoin
    }, LONGEST_ARRIVAL)

    // Dropped beside the jar it goes back to the shelf.
    await dropCoin(coin, -10)
    await expect(coin).toBeInTheDocument()
    await expect(openPage).not.toHaveBeenCalled()

    await dropCoin(coin, -130)
    await waitFor(function pageIsOpened() {
      expect(openPage).toHaveBeenCalledWith(
        MADE_UP_PAGE,
        '_blank',
        'noopener,noreferrer',
      )
    }, LONGEST_ARRIVAL)
    await waitUntilGone(canvas)
  },
}

async function dropCoin(coin: Element, movedRight: number) {
  const { left, top } = coin.getBoundingClientRect()
  const start = { clientX: left, clientY: top }
  const end = { clientX: left + movedRight, clientY: top - 60 }

  await fireEvent.pointerDown(coin, start)
  await fireEvent.pointerMove(coin, end)
  await fireEvent.pointerUp(coin, end)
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
      <ArrivingSupport look="receipt" supportPage={MADE_UP_PAGE} />
    </>
  )
}

function pretendToHavePage() {
  const address = document.createElement('meta')

  address.name = SUPPORT_PAGE_NAME
  address.content = MADE_UP_PAGE
  document.head.append(address)

  return function removePage() {
    address.remove()
  }
}

export const ComesAfterCopyingAndTheCookieAnswer: Story = {
  beforeEach: pretendToHavePage,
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

const looks = StyleSheet.create({
  compare: {
    gap: 20,
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    backgroundColor: docsColors.surface,
  },
  words: {
    color: design.foreground,
    fontSize: 14,
  },
  stands: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  // A part that is moved holds what is fixed to the window, so each invitation
  // stands in the corner of its own box.
  stand: {
    width: 400,
    height: 600,
    overflow: 'hidden',
    padding: 20,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    backgroundColor: docsColors.stage,
    transform: 'translateZ(0px)',
  },
  name: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
})

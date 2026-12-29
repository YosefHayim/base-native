import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect } from 'storybook/test'

import { ConsentBanner } from '@/consent/banner'
import { words } from '@/consent/words'

import {
  forgetSupport,
  LONGEST_ARRIVAL,
  MADE_UP_PAGE,
  writeSupportPage,
} from '@/stories/steps/support-visit'

const meta = {
  title: 'Cookie card',
  component: CookieCard,
  beforeEach() {
    forgetSupport()

    return writeSupportPage(MADE_UP_PAGE)
  },
} satisfies Meta<typeof CookieCard>

export default meta

type Story = StoryObj<typeof meta>

function CookieCard() {
  const [isGone, setIsGone] = useState(false)

  function keepNothing() {}

  function takeAway() {
    setIsGone(true)
  }

  if (isGone) {
    return <Text>The card is gone</Text>
  }

  return (
    <ConsentBanner
      isReopened={false}
      savedIds={[]}
      themeMode="light"
      onAnswer={keepNothing}
      onGone={takeAway}
    />
  )
}

export const OkIsThankedAndAsksForNothingElse: Story = {
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole('button', { name: words.ok }))
    await canvas.findByText(words.answers.ok.title)
    await canvas.findByText('The card is gone', undefined, LONGEST_ARRIVAL)

    // So the one question of 90 days is still there for the third copy.
    await expect(
      window.localStorage.getItem('touchmade-support-asked-at'),
    ).toBeNull()
  },
}

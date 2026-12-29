import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, spyOn, waitFor, within } from 'storybook/test'

import CartScreenRoute from '@/app/(docs)/components/cart-screen'
import { saveDeviceChoice } from '@/docs/component-page/stage/device-choice'
import { savePhoneChoice } from '@/docs/component-page/stage/phone-choice'

import en from '@/en.json'
import { WebsiteWindow } from '@/stories/steps/website-window'

const LONGEST_WAIT = { timeout: 5000 }
const LONGEST_FADE = 200

const meta = {
  title: 'Changes on the stage with reduced motion',
  component: WebsiteWindow,
  parameters: { layout: 'fullscreen' },
  args: { height: 884, pages: { 'cart-screen': CartScreenRoute } },
  beforeEach: function askForLessMotion() {
    const { matchMedia } = window

    saveDeviceChoice('phone')
    savePhoneChoice('iphone')
    spyOn(window, 'matchMedia').mockImplementation(function answer(question) {
      if (question.includes('prefers-reduced-motion')) {
        return matchMedia.call(window, 'all')
      }

      return matchMedia.call(window, question)
    })
  },
} satisfies Meta<typeof WebsiteWindow>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function findPart(id: string) {
  const part = document.getElementById(id)

  if (part == null) {
    throw new Error(`The stage has no part with the id ${id}.`)
  }

  return part
}

// Only what a script moves. The rules of the page stop the rest by themselves.
function listScriptedMovements() {
  const movements = findPart('stage-inner').getAnimations({ subtree: true })

  return movements.filter(function isScripted(movement) {
    return (
      movement instanceof CSSAnimation == false &&
      movement instanceof CSSTransition == false
    )
  })
}

async function changeDevices({ canvas }: PlayStep) {
  await canvas.findAllByText('Speckled bowl', {}, LONGEST_WAIT)

  const bar = within(findPart('stage-dock'))

  for (const name of [en.stageTablet, en.stageWeb, en.stagePhone]) {
    bar.getByRole('button', { name }).click()

    await waitFor(function seeTheFade() {
      expect(listScriptedMovements()).not.toHaveLength(0)
    })

    for (const { effect } of listScriptedMovements()) {
      if (effect instanceof KeyframeEffect == false) {
        throw new Error('A movement without steps can not be checked.')
      }

      for (const step of effect.getKeyframes()) {
        await expect(step).not.toHaveProperty('transform')
      }

      await expect(Number(effect.getTiming().duration)).toBeLessThan(
        LONGEST_FADE,
      )
    }

    await waitFor(function removeThePicture() {
      expect(findPart('stage-pictures').children).toHaveLength(0)
    }, LONGEST_WAIT)
  }
}

export const ChangesOnlyFade: Story = { play: changeDevices }

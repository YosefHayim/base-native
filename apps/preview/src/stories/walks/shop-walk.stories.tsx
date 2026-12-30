import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import { BrowserDevice } from '@/devices/browser-device'
import { ShopWalk } from '@/walks/shop-walk'

const meta = {
  title: 'Walk through the shop and an order',
  component: ShopWalk,
  args: {
    startsAt: 'cart',
    insets: { top: 0, bottom: 0 },
    movesLike: 'iphone',
    onAwayChange: fn(),
    onHintChange: fn(),
  },
  decorators: [
    function inAPhone(ShowStory) {
      return (
        <View style={styles.phone}>
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof ShopWalk>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type FoundRole =
  'button' | 'combobox' | 'group' | 'heading' | 'radio' | 'switch' | 'textbox'

// The shop answers like a server, about a second after every question.
const LONG_WAIT = { timeout: 8000 }

function isInFront(element: HTMLElement) {
  return element.closest('[inert]') == null
}

async function findInFront(
  { canvas }: PlayStep,
  role: FoundRole,
  name: string | RegExp,
) {
  return waitFor(function findIt() {
    const found = canvas.getAllByRole(role, { name }).filter(isInFront).at(-1)

    if (found == null) {
      throw new Error(`Nothing in front is called ${name}.`)
    }

    return found
  }, LONG_WAIT)
}

async function press(
  step: PlayStep,
  name: string | RegExp,
  role: FoundRole = 'button',
) {
  const control = await findInFront(step, role, name)

  await step.userEvent.click(control)
}

async function seesTitle(step: PlayStep, title: string | RegExp) {
  await waitFor(async function titleHasArrived() {
    await expect(await findInFront(step, 'heading', title)).toBeVisible()
  }, LONG_WAIT)
}

async function seesText({ canvas }: PlayStep, words: string | RegExp) {
  await waitFor(function wordsAreInFront() {
    const inFront = canvas
      .getAllByText(words, { ignore: '[aria-live]' })
      .filter(isInFront)

    expect(inFront.length).toBeGreaterThan(0)
  }, LONG_WAIT)
}

async function applyCoupon(step: PlayStep) {
  await press(step, 'Add a coupon')
  await step.userEvent.type(
    await findInFront(step, 'textbox', 'Coupon code'),
    'KILN10',
  )
  await press(step, 'Apply')
  await seesText(step, '-€13.00')
}

async function walkToTheEnd(step: PlayStep) {
  await applyCoupon(step)
  await press(step, 'Check out')

  await press(step, /^Everyday card/)
  await press(step, /^Travel card/, 'radio')
  await press(step, 'Use this card')
  await press(step, 'Pay €121.90')
  await seesText(step, 'Your bank declined this card. Nothing was charged.')

  await press(step, 'Pay another way')
  await press(step, /^Everyday card/, 'radio')
  await press(step, 'Use this card')
  await press(step, 'Pay €121.90')

  await seesTitle(step, 'Paid. Thank you!')
  await seesText(step, '€121.90')

  await press(step, 'Follow your order')
  await press(step, 'Look again')
  await seesText(step, '2 of 4')
  await press(step, 'Look again')
  await seesText(step, '3 of 4')
  await seesText(step, 'White van, 171-G-2046')
  await press(step, 'Look again')
  await seesText(step, 'Mairead left it beside the plant.')

  await press(step, /^Receipt/)
  await seesTitle(step, 'Receipt')
  await seesText(step, '-€13.00')
  await seesText(step, '€121.90')
  await press(step, 'Back')

  await press(step, /^Send something back/)
  await press(step, /^Speckled bowl/, 'switch')
  await press(step, 'It arrived broken', 'radio')
  await seesText(step, '€68.40')
  await press(step, 'Send it back')
  await seesTitle(step, 'Your return is booked')
  await press(step, 'Done')
  await seesText(step, '€68.40 is on its way back to you')

  await press(step, 'Back')
  await press(step, 'Back to the shop')
  await seesTitle(step, 'Harbour Clay')
  await expect(
    await findInFront(step, 'button', /^Order 4821, €68.40/),
  ).toBeVisible()
}

export const FromTheCartToTheDoorAndBack: Story = { play: walkToTheEnd }

async function buyFromTheShelf(step: PlayStep) {
  await press(step, /^Espresso cup/)
  await press(step, /^Sea green/, 'radio')
  await expect(await findInFront(step, 'button', 'Sold out')).toBeDisabled()

  await press(step, 'Clay', 'radio')

  const addButton = await findInFront(step, 'button', 'Add to cart')

  await step.userEvent.dblClick(addButton)
  await expect(
    await findInFront(step, 'button', 'Open your cart, 1 thing'),
  ).toBeVisible()

  await press(step, 'See your cart')
  await seesTitle(step, 'Cart')
  await expect(
    await findInFront(step, 'button', 'One more: Espresso cup'),
  ).toBeDisabled()

  await press(step, 'Remove Espresso cup')
  await press(step, 'Put Espresso cup back')
  await expect(
    await findInFront(step, 'button', 'One more: Espresso cup'),
  ).toBeVisible()
}

export const TheLastOneIsAddedOnce: Story = {
  args: { startsAt: 'shop' },
  play: buyFromTheShelf,
}

async function takeTheCouponOut(step: PlayStep) {
  await applyCoupon(step)
  await press(step, 'Remove KILN10')

  await press(step, 'Back')
  await press(step, 'Open your cart, 3 things')
  await expect(await findInFront(step, 'button', 'Add a coupon')).toBeVisible()
}

export const ARemovedCouponStaysAway: Story = { play: takeTheCouponOut }

async function openEmptyCart(step: PlayStep) {
  await press(step, 'Open your cart')
  await seesTitle(step, 'Nothing in here yet')
  await press(step, 'Look around')
  await seesTitle(step, 'Harbour Clay')
}

export const AnEmptyCartLeadsBackToTheShelf: Story = {
  args: { startsAt: 'shop' },
  play: openEmptyCart,
}

async function leaveAndComeBack(step: PlayStep) {
  await press(step, /^Noa Levi/)
  await press(step, 'Enter it by hand')
  await step.userEvent.type(
    await findInFront(step, 'textbox', 'Street'),
    '5 Dock Road',
  )
  await press(step, 'Back')
  await press(step, /^Noa Levi/)
  await expect(await findInFront(step, 'textbox', 'Street')).toHaveValue(
    '5 Dock Road',
  )

  await step.userEvent.type(
    await findInFront(step, 'textbox', 'Town'),
    'Galway',
  )
  await step.userEvent.type(
    await findInFront(step, 'textbox', 'Eircode'),
    'H91 AA00',
  )
  await press(step, 'Send it there')
  await expect(
    await findInFront(step, 'button', 'Noa Levi, 5 Dock Road, Galway'),
  ).toBeVisible()
}

export const AHalfTypedAddressIsKept: Story = {
  args: { startsAt: 'checkout' },
  play: leaveAndComeBack,
}

async function payWithoutConnection(step: PlayStep) {
  await press(step, /^Everyday card/)
  await press(step, /^Studio card/, 'radio')
  await press(step, 'Use this card')
  await press(step, 'Pay €134.90')
  await seesText(step, 'We lost the connection while you paid')
  await seesTitle(step, 'Paid. Thank you!')

  await press(step, 'Back to the shop')
  await press(step, 'Open your cart')
  await seesText(step, 'Saved for later')
}

export const ALostConnectionNeverChargesTwice: Story = {
  args: { startsAt: 'checkout' },
  play: payWithoutConnection,
}

async function pressBackOfTheBrowser(step: PlayStep) {
  await press(step, 'Pay €134.90')
  await waitFor(async function nobodyLeavesWhilePaying() {
    await expect(
      await findInFront(step, 'button', 'Back in the browser'),
    ).toBeDisabled()
  })
  await seesTitle(step, 'Paid. Thank you!')
  await expect(
    await findInFront(step, 'button', 'Back in the browser'),
  ).toBeDisabled()

  await press(step, 'Follow your order')
  await press(step, 'Back in the browser')
  await seesTitle(step, 'Paid. Thank you!')
}

function WalkInABrowser(args: PlayStep['args']) {
  const [way, setWay] = useState<{ goBack: (() => void) | null }>({
    goBack: null,
  })

  return (
    <BrowserDevice height={640} title="Shop" width={900} onBack={way.goBack}>
      <ShopWalk
        {...args}
        movesLike="web"
        onBackChange={function followWay(goBack) {
          setWay({ goBack })
        }}
      />
    </BrowserDevice>
  )
}

export const BackNeverLeadsToAPaidCheckout: Story = {
  args: { startsAt: 'checkout' },
  render: WalkInABrowser,
  play: pressBackOfTheBrowser,
}

function showFromRightToLeft(args: PlayStep['args']) {
  return (
    <DirectionProvider direction="rtl" entrance="none" style={styles.fill}>
      <ShopWalk {...args} />
    </DirectionProvider>
  )
}

export const FromRightToLeft: Story = { render: showFromRightToLeft }

const styles = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
  fill: {
    height: 760,
  },
})

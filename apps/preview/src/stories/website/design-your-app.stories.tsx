import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor, within } from 'storybook/test'

import { readKitAddress, writeCode } from '@/app-kit/kit-address'
import { startingSets } from '@/app-kit/starting-sets'
import kitCopy from '@/copy/app-kit.json'
import { SCRIPT_WAIT, SharedEditor } from '@/stories/steps/shared-editor'

const meta = {
  title: 'Design editor, your app',
  component: SharedEditor,
  args: { address: {} },
} satisfies Meta<typeof SharedEditor>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

// The phone waits until the stage knows how large it is.
async function findPhone(canvas: Canvas) {
  return within(await canvas.findByRole('region', { name: kitCopy.phone }))
}

// The cards to pick from stand in the panel, under the name of their group.
async function openComponents({ canvas, userEvent }: PlayStep, group: string) {
  await userEvent.click(
    await canvas.findByRole('tab', { name: kitCopy.componentsTitle }),
  )
  await userEvent.click(canvas.getByRole('tab', { name: group }))
}

function readScroller(titleOfApp: HTMLElement) {
  const scroller = titleOfApp.parentElement?.parentElement

  if (scroller == null) {
    throw new Error('The app on the phone has nothing to scroll.')
  }

  return scroller
}

function writeCodeOfTheShop() {
  const shop = startingSets.find(function isShop({ title }) {
    return title == kitCopy.sets.shop
  })
  const { kit } = readKitAddress({})

  return writeCode({ ...kit, picks: shop?.picks ?? [] })
}

async function takesPicksToTheCommand({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('button', { name: kitCopy.sets.shop })
  // A first visitor already has the basics.
  await expect(canvas.queryByText(kitCopy.takeEmpty)).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: kitCopy.removeAll }))
  await expect(await canvas.findByText(kitCopy.takeEmpty)).toBeVisible()

  await userEvent.click(
    await canvas.findByRole('button', { name: kitCopy.sets.shop }),
  )

  await expect(canvas.queryByText(kitCopy.takeEmpty)).toBeNull()
  await expect(
    canvas.getByText(kitCopy.code.replace('{code}', writeCodeOfTheShop())),
  ).toBeVisible()

  const phone = await findPhone(canvas)
  const cartRow = await phone.findByRole(
    'button',
    { name: 'Cart' },
    SCRIPT_WAIT,
  )

  await userEvent.click(cartRow)
  await expect(
    await phone.findByRole('heading', { name: 'Cart' }),
  ).toBeVisible()
}

async function undoesAChangeOfManyPicks(step: PlayStep) {
  const { canvas, userEvent } = step

  await openComponents(step, kitCopy.roles.content)

  const card = await canvas.findByRole('button', { name: 'Card' }, SCRIPT_WAIT)
  const undoButton = canvas.getByRole('button', { name: kitCopy.undo })

  await expect(card).toHaveAttribute('aria-pressed', 'true')
  await expect(undoButton).toBeDisabled()

  await userEvent.click(canvas.getByRole('button', { name: kitCopy.removeAll }))
  await expect(card).toHaveAttribute('aria-pressed', 'false')

  await userEvent.click(undoButton)
  await expect(card).toHaveAttribute('aria-pressed', 'true')
  await expect(undoButton).toBeDisabled()
}

async function picksOnANarrowScreen(step: PlayStep) {
  const { canvas, userEvent } = step

  await openComponents(step, kitCopy.roles.number)

  const metric = await canvas.findByRole(
    'button',
    { name: 'Metric' },
    SCRIPT_WAIT,
  )
  const topBefore = metric.getBoundingClientRect().top

  // Without a pointer, the page only moves if the layout does.
  metric.focus({ preventScroll: true })
  await userEvent.keyboard('{Enter}')

  await expect(metric).toHaveAttribute('aria-pressed', 'true')
  await expect(metric.getBoundingClientRect().top).toBe(topBefore)

  canvas.getByRole('button', { name: 'Remove Card' }).focus()
  await userEvent.keyboard('{Enter}')

  await expect(canvas.queryByRole('button', { name: 'Remove Card' })).toBeNull()
  await expect(
    canvas.getByRole('button', { name: 'Remove Button' }),
  ).toHaveFocus()
}

async function keepsTheKeysAfterTheLastPick({ canvas, userEvent }: PlayStep) {
  const cross = await canvas.findByRole(
    'button',
    { name: 'Remove Button' },
    SCRIPT_WAIT,
  )

  cross.focus()
  await userEvent.keyboard('{Enter}')

  const colorLock = kitCopy.lock.replace('{title}', kitCopy.colorMix)

  await expect(
    canvas.queryByRole('button', { name: 'Remove Button' }),
  ).toBeNull()
  await expect(canvas.getByRole('button', { name: colorLock })).toHaveFocus()
}

async function scrollsToTheEndOfALongApp({ canvas }: PlayStep) {
  const phone = await findPhone(canvas)
  const scroller = readScroller(
    await phone.findByRole('heading', { name: 'My app' }, SCRIPT_WAIT),
  )

  scroller.scrollTop = scroller.scrollHeight
  await waitFor(function lastRowStandsAboveTheHomeLine() {
    const lastRow = phone.getByRole('button', { name: 'Settings' })
    const endOfRow = lastRow.getBoundingClientRect().bottom
    const wholePhone = canvas.getByRole('region', { name: kitCopy.phone })
    const endOfPhone = wholePhone.getBoundingClientRect().bottom

    expect(endOfRow).toBeLessThan(endOfPhone)
  })
}

async function showsWhatIsPressedOnTheShelf({ canvas, userEvent }: PlayStep) {
  const showCart = await canvas.findByRole(
    'button',
    { name: kitCopy.show.replace('{title}', 'Cart') },
    SCRIPT_WAIT,
  )

  await userEvent.click(showCart)

  const phone = await findPhone(canvas)

  await expect(
    await phone.findByRole('heading', { name: 'Cart' }),
  ).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', {
      name: kitCopy.show.replace('{title}', 'Activity gauge'),
    }),
  )
  await waitFor(function phoneWentToTheGauge() {
    const title = phone.getByRole('heading', { name: 'My app' })

    expect(readScroller(title).scrollTop).toBeGreaterThan(0)
  })
}

export const YourApp: Story = {
  play: takesPicksToTheCommand,
}

export const UndoesAChangeOfManyPicks: Story = {
  play: undoesAChangeOfManyPicks,
}

export const PicksOnANarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1' } },
  play: picksOnANarrowScreen,
}

export const RemovesTheLastPick: Story = {
  args: { address: { picks: 'button' } },
  play: keepsTheKeysAfterTheLastPick,
}

export const ScrollsToTheEnd: Story = {
  play: scrollsToTheEndOfALongApp,
}

export const ShowsThePressedPicture: Story = {
  args: {
    address: { picks: 'metric.savings-jar.activity-gauge.button.cart-screen' },
  },
  play: showsWhatIsPressedOnTheShelf,
}

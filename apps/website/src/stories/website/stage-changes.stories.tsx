import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor, within } from 'storybook/test'

import ButtonRoute from '@/app/(docs)/components/button'
import CartScreenRoute from '@/app/(docs)/components/cart-screen'
import { saveDeviceChoice } from '@/docs/component-page/stage/device-choice'
import { savePhoneChoice } from '@/docs/component-page/stage/phone-choice'
import en from '@/en.json'
import { waitForFrame } from '@/stories/steps/wait'
import { WebsiteWindow } from '@/stories/steps/website-window'

// Longer than a movement of the stage, also on a busy computer.
const FILM_MILLISECONDS = 900
const LONGEST_WAIT = { timeout: 5000 }

const meta = {
  title: 'Changes on the stage',
  component: WebsiteWindow,
  parameters: {
    layout: 'fullscreen',
    viewport: {
      options: {
        computer: {
          name: 'Computer',
          styles: { width: '1588px', height: '884px' },
        },
        phone: { name: 'Phone', styles: { width: '390px', height: '844px' } },
      },
    },
  },
  globals: { viewport: { value: 'computer' } },
  args: { height: 884, pages: { 'cart-screen': CartScreenRoute } },
  beforeEach: function startWithIphone() {
    saveDeviceChoice('phone')
    savePhoneChoice('iphone')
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

function findDevice() {
  const device = findPart('stage-object').querySelector('[data-testid=device]')

  if (device == null) {
    throw new Error('No device stands on the stage.')
  }

  return device
}

function writePlace(part: Element) {
  const { left, top, width, height } = part.getBoundingClientRect()

  return [left, top, width, height].map(Math.round).join(' ')
}

function writePlaces() {
  return {
    title: writePlace(findPart('stage-title')),
    switch: writePlace(findPart('stage-phone-switch')),
    bar: writePlace(findPart('stage-dock')),
    phone: writePlace(findDevice()),
  }
}

// Looks at every single picture that the screen shows during a change.
function filmStage<Shot>(takeShot: () => Shot) {
  const startedAt = performance.now()
  const film: Shot[] = []

  return new Promise<Shot[]>(function run(finish) {
    function takeNextShot() {
      film.push(takeShot())

      if (performance.now() - startedAt < FILM_MILLISECONDS) {
        requestAnimationFrame(takeNextShot)
      } else {
        finish(film)
      }
    }

    requestAnimationFrame(takeNextShot)
  })
}

function findSettingsButton() {
  return within(findPart('stage-dock')).getByRole('button', {
    name: en.playgroundSettings,
  })
}

async function openAndCloseSettings({ canvas }: PlayStep) {
  await canvas.findAllByText('Speckled bowl', {}, LONGEST_WAIT)
  await filmStage(writePlaces)

  const placesBefore = writePlaces()

  for (const isOpenAfterwards of [true, false]) {
    findSettingsButton().click()

    const film = await filmStage(writePlaces)

    for (const places of film) {
      await expect(places).toEqual(placesBefore)
    }

    const settings = canvas.queryByRole('complementary')

    await expect(settings != null).toBe(isOpenAfterwards)
  }
}

export const SettingsMoveNothing: Story = { play: openAndCloseSettings }

async function changeCartThenSettings({ canvas, userEvent }: PlayStep) {
  await canvas.findAllByText('Speckled bowl', {}, LONGEST_WAIT)

  const phone = within(findPart('stage-phones'))
  const [oneMore] = phone.getAllByRole('button', {
    name: 'One more: Speckled bowl',
  })

  if (oneMore == null) {
    throw new Error('The cart has no button for one more.')
  }

  const quantityBefore = Number(oneMore.previousElementSibling?.textContent)

  await userEvent.click(oneMore)

  const quantityAfter = String(quantityBefore + 1)
  const pictures = [...findDevice().querySelectorAll('svg,img')]

  await userEvent.click(findSettingsButton())

  const settings = within(await canvas.findByRole('complementary'))

  await userEvent.click(settings.getByText('USD'))

  await expect(findDevice()).toHaveTextContent('$')
  await expect(oneMore).toBeInTheDocument()
  await expect(oneMore.previousElementSibling).toHaveTextContent(quantityAfter)

  for (const picture of pictures) {
    await expect(picture).toBeInTheDocument()
  }
}

export const SettingsKeepWhatWasDone: Story = { play: changeCartThenSettings }

async function openSettingsWithKeys({ canvas, userEvent }: PlayStep) {
  await canvas.findAllByText('Speckled bowl', {}, LONGEST_WAIT)

  const settingsButton = findSettingsButton()

  settingsButton.focus()
  await userEvent.keyboard('{Enter}')

  const settings = await canvas.findByRole('complementary')

  await waitFor(function goIntoTheSettings() {
    expect(settings).toHaveFocus()
  })

  await userEvent.tab()
  await expect(settings).toContainElement(focusedPart())

  // A digit belongs to the settings now, and not to the sections of the page.
  await userEvent.keyboard('3')
  await expect(
    within(findPart('section-bar')).getByRole('link', {
      name: en.sectionPreview,
    }),
  ).toHaveAttribute('aria-current', 'true')

  await userEvent.keyboard('{Escape}')
  await expect(canvas.queryByRole('complementary')).not.toBeInTheDocument()
  await expect(settingsButton).toHaveFocus()
}

function focusedPart() {
  if (document.activeElement instanceof HTMLElement) {
    return document.activeElement
  }

  return null
}

export const SettingsOpenAndCloseWithKeys: Story = {
  play: openSettingsWithKeys,
}

function hasDeviceInSight() {
  const stage = findPart('stage-inner')
  const devices = [...stage.querySelectorAll('[data-testid=device]')]

  return devices.some(function isInSight(device) {
    const { width, height } = device.getBoundingClientRect()

    return width > 0 && height > 0
  })
}

async function pressThreeDevicesQuickly({ canvas }: PlayStep) {
  await canvas.findAllByText('Speckled bowl', {}, LONGEST_WAIT)

  const bar = within(findPart('stage-dock'))

  for (const name of [en.stageTablet, en.stageWeb, en.stagePhone]) {
    bar.getByRole('button', { name }).click()
    await waitForFrame()
  }

  const film = await filmStage(hasDeviceInSight)

  await expect(film).not.toContain(false)
  await expect(findPart('stage-phone-switch')).toBeVisible()
  await waitFor(function removeAllPictures() {
    expect(findPart('stage-pictures').children).toHaveLength(0)
  }, LONGEST_WAIT)
}

export const LastPressDecides: Story = { play: pressThreeDevicesQuickly }

async function openSettingsOnAPhone({ canvas }: PlayStep) {
  await canvas.findAllByText('Delete album', {}, LONGEST_WAIT)

  const title = findPart('stage-title')
  const object = findPart('stage-object')

  function readDistance() {
    const objectTop = object.getBoundingClientRect().top

    return Math.round(objectTop - title.getBoundingClientRect().top)
  }

  // Until the component has arrived.
  await filmStage(readDistance)

  const distanceBefore = readDistance()

  findSettingsButton().click()

  for (const distance of await filmStage(readDistance)) {
    await expect(distance).toBe(distanceBefore)
  }

  const settings = findPart('stage-settings').getBoundingClientRect()
  const bar = findPart('stage-dock').getBoundingClientRect()
  const componentTop = object.getBoundingClientRect().top

  await expect(settings.bottom).toBeLessThan(bar.top)
  await expect(componentTop).toBeLessThan(settings.top)
}

export const NarrowSettingsStandAboveTheBar: Story = {
  args: { height: 844, pages: { button: ButtonRoute } },
  globals: { viewport: { value: 'phone' } },
  play: openSettingsOnAPhone,
}

// Opens the web version of a new Expo app that fill-new-app.ts has filled:
// NEW_APP=<folder of the app> pnpm exec vitest run --config new-app/vitest.config.mts new-app.test
import { resolve } from 'node:path'
import type { Locator, Page } from 'playwright'
import type { TestContext } from 'vitest'
import { afterAll, beforeAll, describe, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import { listShowcaseFolders, listShowcases } from './showcase-files.ts'

type SpokenRole = 'tab' | 'switch' | 'checkbox' | 'button' | 'slider'

// What a screen reader is expected to say about one control of a folder.
type SpokenState = [
  folder: string,
  showcase: string,
  role: SpokenRole,
  attribute: string,
  spokenState: string,
]

let app: BuiltSite

async function openApp() {
  const newAppFolder = process.env.NEW_APP

  if (newAppFolder == undefined) {
    throw new Error('Set NEW_APP to the folder of the new app')
  }

  app = await openBuiltSite(resolve(newAppFolder, 'dist'))
}

async function closeApp() {
  await app.close()
}

async function openFolder(folder: string) {
  const page = await app.browser.newPage()
  const pageErrors: string[] = []

  page.on('pageerror', function rememberError({ message }) {
    pageErrors.push(message)
  })
  // A picture that arrives late can still bring an error.
  await page.goto(`${app.address}/?folder=${folder}`, {
    waitUntil: 'networkidle',
  })

  return { page, pageErrors }
}

function listShownNames(page: Page) {
  const showcases = page.getByTestId('showcase')

  return showcases.evaluateAll(function readNames(showcases: HTMLElement[]) {
    return showcases
      .filter(function hasHeight({ offsetHeight }) {
        return offsetHeight > 0
      })
      .map(function readName({ id }) {
        return id
      })
  })
}

// Tests that run at the same time each bring their own expect.
async function showsEveryComponent(folder: string, { expect }: TestContext) {
  const namesInFolder = listShowcases()
    .filter(function isInFolder(showcase) {
      return showcase.folder == folder
    })
    .map(function readName({ name }) {
      return name
    })

  const { page, pageErrors } = await openFolder(folder)

  const problems = await page.getByTestId('problem').allTextContents()

  expect(problems).toEqual([])
  expect(pageErrors).toEqual([])
  await expect
    .poll(function readShownNames() {
      return listShownNames(page)
    })
    .toEqual(namesInFolder)
  await page.close()
}

function listPlaces(locator: Locator) {
  return locator.locator('div').evaluateAll(function readPlaces(parts) {
    return parts.map(function readPlace(part) {
      return part.getBoundingClientRect().left
    })
  })
}

async function movesWhenPressed({ expect }: TestContext) {
  const { page } = await openFolder('choices')
  const firstSwitch = page.getByRole('switch').first()
  const restingPlaces = await listPlaces(firstSwitch)

  await firstSwitch.click()

  await expect
    .poll(function readPlaces() {
      return listPlaces(firstSwitch)
    })
    .not.toEqual(restingPlaces)
  await page.close()
}

// The first control with this role in a showcase, before anybody touches it.
const SPOKEN_STATES: SpokenState[] = [
  ['navigation', '#tabs', 'tab', 'aria-selected', 'true'],
  ['choices', '#switch', 'switch', 'aria-checked', 'true'],
  ['choices', '#checkbox', 'checkbox', 'aria-checked', 'mixed'],
  ['overlays', '#dropdown-menu', 'button', 'aria-expanded', 'false'],
  ['sliders', '#slider', 'slider', 'aria-valuenow', '100'],
  ['sliders', '#slider', 'slider', 'aria-valuetext', '€ 100'],
]

async function saysState(
  [folder, showcase, role, attribute, spokenState]: SpokenState,
  { expect }: TestContext,
) {
  const { page } = await openFolder(folder)
  const control = page.locator(showcase).getByRole(role).first()

  expect(await control.getAttribute(attribute)).toBe(spokenState)
  await page.close()
}

async function saysNewState({ expect }: TestContext) {
  const { page } = await openFolder('navigation')
  const lastTab = page.locator('#tabs').getByRole('tab').last()

  expect(await lastTab.getAttribute('aria-selected')).toBe('false')

  await lastTab.click()

  await expect
    .poll(function readChosen() {
      return lastTab.getAttribute('aria-selected')
    })
    .toBe('true')
  await page.close()
}

async function saysDisabled({ expect }: TestContext) {
  const { page } = await openFolder('choices')
  const lockedSwitch = page.locator('#switch').getByRole('switch').last()

  expect(await lockedSwitch.isDisabled()).toBe(true)
  await page.close()
}

async function walksToTakenPill({ expect }: TestContext) {
  const { page } = await openFolder('play')
  const pills = page.locator('#pill-pack')
  const duePill = pills.getByRole('button', { name: 'due now' })

  await duePill.press('ArrowLeft')

  const reached = pills.locator(':focus')

  expect(await reached.getAttribute('aria-label')).toContain(', taken')
  await page.close()
}

function isInFocus(control: Locator) {
  return control.evaluate(function readFocus(part) {
    return part == part.ownerDocument.activeElement
  })
}

async function keepsFocusWhenPaid({ expect }: TestContext) {
  const { page } = await openFolder('buttons')
  const payButton = page.locator('#confirm-slider').getByRole('button').first()
  const nameBefore = await payButton.getAttribute('aria-label')

  // It pays when the key is held.
  await payButton.focus()
  await page.keyboard.down('Enter')

  await expect
    .poll(function readName() {
      return payButton.getAttribute('aria-label')
    })
    .not.toBe(nameBefore)
  expect(await isInFocus(payButton)).toBe(true)
  await page.close()
}

async function keepsFocusWhenEmpty({ expect }: TestContext) {
  const { page } = await openFolder('play')
  const buttons = page.locator('#toss-bin').getByRole('button')
  // It comes after the four things.
  const bin = buttons.nth(4)

  await buttons.first().press('Enter')
  await expect
    .poll(function readName() {
      return bin.getAttribute('aria-label')
    })
    .not.toBe('The bin is empty')

  await bin.press('Enter')

  await expect
    .poll(function readName() {
      return bin.getAttribute('aria-label')
    })
    .toBe('The bin is empty')
  expect(await isInFocus(bin)).toBe(true)
  await page.close()
}

describe('a new Expo app in the browser', function describeNewApp() {
  beforeAll(openApp)
  afterAll(closeApp)

  test.concurrent.for(listShowcaseFolders())(
    'shows every component of %s',
    showsEveryComponent,
  )
  test.concurrent('a switch moves when it is pressed', movesWhenPressed)
  test.concurrent.for(SPOKEN_STATES)(
    'a screen reader hears in %s, %s: %s, %s=%s',
    saysState,
  )
  test.concurrent('a screen reader hears which tab was opened', saysNewState)
  test.concurrent('a screen reader hears a locked switch', saysDisabled)
  test.concurrent('the arrow keys reach a taken pill', walksToTakenPill)
  test.concurrent('a paid slider keeps the focus', keepsFocusWhenPaid)
  test.concurrent('an emptied bin keeps the focus', keepsFocusWhenEmpty)
})

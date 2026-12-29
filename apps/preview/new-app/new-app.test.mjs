// Opens the web version of a new Expo app that fill-new-app.mjs has filled:
// NEW_APP=<folder of the app> pnpm exec vitest run --config new-app/vitest.config.mts
import { resolve } from 'node:path'
import { afterAll, beforeAll, describe, test } from 'vitest'

import { openBuiltSite } from '../built-site/open-built-site.mjs'
import { listShowcaseFolders, listShowcases } from './showcase-files.mjs'

let app

async function openApp() {
  app = await openBuiltSite(resolve(process.env.NEW_APP, 'dist'))
}

async function closeApp() {
  await app.close()
}

async function openFolder(folder) {
  const page = await app.browser.newPage()
  const pageErrors = []

  page.on('pageerror', function rememberError({ message }) {
    pageErrors.push(message)
  })
  // A picture that arrives late can still bring an error.
  await page.goto(`${app.address}/?folder=${folder}`, {
    waitUntil: 'networkidle',
  })

  return { page, pageErrors }
}

function listShownNames(page) {
  const showcases = page.getByTestId('showcase')

  return showcases.evaluateAll(function readNames(showcases) {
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
async function showsEveryComponent(folder, { expect }) {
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

function listPlaces(locator) {
  return locator.locator('div').evaluateAll(function readPlaces(parts) {
    return parts.map(function readPlace(part) {
      return part.getBoundingClientRect().left
    })
  })
}

async function movesWhenPressed({ expect }) {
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

describe('a new Expo app in the browser', function describeNewApp() {
  beforeAll(openApp)
  afterAll(closeApp)

  test.concurrent.for(listShowcaseFolders())(
    'shows every component of %s',
    showsEveryComponent,
  )
  test.concurrent('a switch moves when it is pressed', movesWhenPressed)
})

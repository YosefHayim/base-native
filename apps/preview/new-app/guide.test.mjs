// Follows "Getting started" word for word, in an empty folder:
// TOUCHMADE_PACKAGE=<packed kit> pnpm exec vitest run --config new-app/vitest.config.mts guide.test
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

const guideFile = new URL('../src/copy/getting-started.json', import.meta.url)
const guide = JSON.parse(readFileSync(guideFile, 'utf8'))

const INSTALL_MILLISECONDS = 600_000
const START_MILLISECONDS = 120_000

// Not the port of Expo, where another app may be running on your own computer.
const PORT = '8197'
const APP_ADDRESS = `http://localhost:${PORT}`

const LIGHT_PAGE = 'rgb(255, 255, 255)'
const DARK_PAGE = 'rgb(9, 9, 11)'

const readerFolder = mkdtempSync(join(tmpdir(), 'touchmade-guide-'))
const appFolder = join(readerFolder, 'my-app')

// The reader's own terminal knows nothing of the pnpm that runs this test. With
// CI, Expo doesn't install the packages of a new app, or notice a changed file.
const ownSettings = Object.entries(process.env).filter(
  function isKnownToTheReader([name]) {
    return name != 'CI' && name.toLowerCase().startsWith('npm_') == false
  },
)

// npx takes a command that is installed for the whole computer before it asks
// npm. So "npx touchmade" is the kit of this repository.
const readerSettings = {
  ...Object.fromEntries(ownSettings),
  NPM_CONFIG_USERCONFIG: join(readerFolder, 'no-npm-settings'),
  NPM_CONFIG_PREFIX: join(readerFolder, 'installed'),
  NPM_CONFIG_YES: 'true',
  EXPO_NO_TELEMETRY: '1',
  RCT_METRO_PORT: PORT,
}

let expo
let browser

// Gives the folder in which the reader is standing after the last command.
function typeCommands(commands) {
  const script = ['set -e', ...commands, 'pwd'].join('\n')
  const output = execFileSync('bash', ['-c', script], {
    cwd: readerFolder,
    env: readerSettings,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })

  return output.trim().split('\n').at(-1)
}

function startExpo(folder) {
  // Its own group, so that Expo stops together with the npx that started it.
  expo = spawn('bash', ['-c', guide.phoneCommand], {
    cwd: folder,
    env: readerSettings,
    stdio: ['ignore', 'inherit', 'inherit'],
    detached: true,
  })
}

async function readAppStatus() {
  if (expo.exitCode != null) {
    return 'stopped'
  }

  try {
    const answer = await fetch(`${APP_ADDRESS}/status`)

    return await answer.text()
  } catch {
    return 'starting'
  }
}

async function followGuideUntilTheAppStarts() {
  const kitPackage = process.env.TOUCHMADE_PACKAGE

  execFileSync('npm', ['install', '--global', kitPackage], {
    env: readerSettings,
  })

  // npm only has the kit of the last release, so this one is in the app already
  // when the command looks for it.
  const lastFolder = typeCommands([
    guide.newCommand,
    `npm install "${kitPackage}"`,
    guide.addCommand,
  ])

  writeFileSync(join(appFolder, guide.useFile), guide.useCode)
  startExpo(lastFolder)
  browser = await chromium.launch()
}

async function cleanUp() {
  await browser?.close()

  if (expo != null && expo.exitCode == null) {
    process.kill(-expo.pid)
  }

  rmSync(readerFolder, { recursive: true, force: true, maxRetries: 5 })
}

async function openApp(colorScheme) {
  const page = await browser.newPage({
    colorScheme,
    viewport: { width: 390, height: 844 },
  })

  // Expo builds the app when the first page asks for it.
  await page.goto(APP_ADDRESS, { timeout: START_MILLISECONDS })

  return page
}

async function startsWithButton() {
  await expect
    .poll(readAppStatus, { timeout: START_MILLISECONDS })
    .not.toBe('starting')
  expect(await readAppStatus()).toBe('packager-status:running')

  const page = await openApp('light')

  await page.getByRole('button', { name: guide.useLabel }).waitFor()
  await page.close()
}

function readPageColor(page) {
  return page
    .getByRole('button', { name: guide.useLabel })
    .evaluate(function findPageColor(button) {
      const behindTheButton = document
        .elementsFromPoint(20, window.innerHeight / 2)
        .filter(function isBehind(element) {
          return element.contains(button)
        })
      const colors = behindTheButton.map(function readColor(element) {
        return getComputedStyle(element).backgroundColor
      })

      return colors.find(function isVisible(color) {
        return color != 'rgba(0, 0, 0, 0)'
      })
    })
}

async function followsPhone() {
  writeFileSync(join(appFolder, guide.ownFile), guide.ownCode)

  const lightPage = await openApp('light')
  const darkPage = await openApp('dark')

  await expect
    .poll(function readLightPage() {
      return readPageColor(lightPage)
    })
    .toBe(LIGHT_PAGE)
  await expect
    .poll(function readDarkPage() {
      return readPageColor(darkPage)
    })
    .toBe(DARK_PAGE)
}

describe('a reader who follows "Getting started"', function describeGuide() {
  beforeAll(followGuideUntilTheAppStarts, INSTALL_MILLISECONDS)
  afterAll(cleanUp)

  test(
    'sees the button after "npx expo start"',
    startsWithButton,
    INSTALL_MILLISECONDS,
  )
  test(
    'has a page that is light in light mode and dark in dark mode',
    followsPhone,
    INSTALL_MILLISECONDS,
  )
})

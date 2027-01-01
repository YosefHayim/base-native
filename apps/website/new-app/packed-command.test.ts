// Runs the npx command from the packed kit, as npm would hand it out. For another
// Expo version, set EXPO_TEMPLATE too, such as expo-template-blank-typescript@sdk-55:
// TOUCHMADE_PACKAGE=<packed kit> pnpm exec vitest run --config new-app/vitest.config.mts packed-command.test
import { execFileSync, spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest'

const EXPO_TEMPLATE =
  process.env.EXPO_TEMPLATE ?? 'expo-template-blank-typescript@58.0.41'
const INSTALL_MILLISECONDS = 600_000

const workFolder = mkdtempSync(join(tmpdir(), 'touchmade-packed-'))
const appFolder = join(workFolder, 'my-app')
const settingsFile = join(appFolder, 'touchmade.json')
const componentsFolder = join(appFolder, 'components', 'ui')
const buttonFile = join(componentsFolder, 'button.tsx')

function makeExpoAppWithTheKit() {
  const kitPackage = process.env.TOUCHMADE_PACKAGE

  if (kitPackage == undefined) {
    throw new Error('Set TOUCHMADE_PACKAGE to the packed kit')
  }

  execFileSync(
    'npx',
    [
      '--yes',
      'create-expo-app@latest',
      appFolder,
      '--template',
      EXPO_TEMPLATE,
      '--no-install',
    ],
    { cwd: workFolder, stdio: 'inherit' },
  )
  execFileSync('npm', ['install', '--no-audit', '--no-fund', kitPackage], {
    cwd: appFolder,
    stdio: 'inherit',
  })
}

function removeWorkFolder() {
  rmSync(workFolder, { recursive: true, force: true })
}

function removeAddedFiles() {
  rmSync(componentsFolder, { recursive: true, force: true })
  rmSync(settingsFile, { force: true })
}

function runTouchmade(...words: string[]) {
  return spawnSync('npx', ['--no-install', 'touchmade', ...words], {
    cwd: appFolder,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: undefined },
  })
}

function savesThePlace() {
  const { status } = runTouchmade('init', '--no-install')
  const settings = JSON.parse(readFileSync(settingsFile, 'utf8'))

  expect(status).toBe(0)
  expect(settings).toEqual({ componentsFolder: 'components/ui' })
  expect(existsSync(join(componentsFolder, 'app-design.tsx'))).toBe(true)
}

function addsTheButton() {
  const { status } = runTouchmade('add', 'button', '--no-install')

  expect(status).toBe(0)
  expect(readFileSync(buttonFile, 'utf8')).toContain('export function Button')
}

function showsTheChangedLine() {
  runTouchmade('add', 'button', '--no-install')

  const changedButton = `${readFileSync(buttonFile, 'utf8')}// mine\n`

  writeFileSync(buttonFile, changedButton)

  const { status, stdout } = runTouchmade('add', 'button', '--diff')

  expect(status).toBe(0)
  expect(stdout).toContain('- // mine')
  expect(readFileSync(buttonFile, 'utf8')).toBe(changedButton)
}

function bringsTheButtonBack() {
  runTouchmade('add', 'button', '--no-install')

  const kitButton = readFileSync(buttonFile, 'utf8')

  writeFileSync(buttonFile, '// mine\n')

  const { status } = runTouchmade(
    'add',
    'button',
    '--overwrite',
    '--no-install',
  )

  expect(status).toBe(0)
  expect(readFileSync(buttonFile, 'utf8')).toBe(kitButton)
}

function suggestsTheRightName() {
  const { status, stderr } = runTouchmade('add', 'buton', '--no-install')

  expect(status).toBe(2)
  expect(stderr).toContain('unknown component "buton"')
  expect(stderr).toContain('Closest names: button')
  expect(existsSync(componentsFolder)).toBe(false)
}

function findsAComponent() {
  const { status, stdout } = runTouchmade('search', 'button', '--json')
  const { components } = JSON.parse(stdout)

  expect(status).toBe(0)
  expect(components).toContainEqual(expect.objectContaining({ name: 'button' }))
}

function namesTheCommands() {
  const { status, stdout } = runTouchmade('--help')

  expect(status).toBe(0)
  expect(stdout).toContain('usage: touchmade <command>')
}

describe('the npx command of the packed kit', function describePackedCommand() {
  beforeAll(makeExpoAppWithTheKit, INSTALL_MILLISECONDS)
  beforeEach(removeAddedFiles)
  afterAll(removeWorkFolder)

  test('init saves where the components go', savesThePlace)
  test('add copies the button into the app', addsTheButton)
  test('--diff shows a changed line and writes nothing', showsTheChangedLine)
  test('--overwrite brings the button of the kit back', bringsTheButtonBack)
  test(
    'a wrong name copies nothing and suggests the right one',
    suggestsTheRightName,
  )
  test('search finds a component', findsAComponent)
  test('help shows how to use it', namesTheCommands)
})

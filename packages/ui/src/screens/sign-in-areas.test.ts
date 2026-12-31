// An area of the sign in screen can be added alone, and the screen then uses it.
import { spawnSync } from 'node:child_process'
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { afterEach, beforeEach, expect, test } from 'vitest'

const commandFile = fileURLToPath(
  new URL('../../command/add-component.mjs', import.meta.url),
)

let app = ''

beforeEach(function makeEmptyApp() {
  app = mkdtempSync(join(tmpdir(), 'touchmade-sign-in-'))
  writeFileSync(join(app, 'package.json'), '{}')
})

afterEach(function removeApp() {
  rmSync(app, { recursive: true, force: true })
})

function add(name: string) {
  const run = spawnSync(
    process.execPath,
    [commandFile, 'add', name, '--path', 'ui', '--no-install'],
    { cwd: app, encoding: 'utf8' },
  )

  expect(run.status, run.stderr).toBe(0)
}

function listCopies() {
  return readdirSync(join(app, 'ui')).sort()
}

function readScreen() {
  return readFileSync(join(app, 'ui', 'sign-in-screen.tsx'), 'utf8')
}

test('the form is added alone, and the screen then uses that copy', function addsFormThenScreen() {
  add('sign-in-form')

  expect(listCopies()).toEqual(['sign-in-form.tsx'])

  add('sign-in-screen')

  expect(listCopies()).toEqual(['sign-in-form.tsx', 'sign-in-screen.tsx'])
  expect(readScreen()).toContain("from './sign-in-form'")
  expect(readScreen()).toContain("from 'touchmade/sign-up-link'")
  expect(readScreen()).toContain("from 'touchmade/other-ways-to-sign-in'")
})

test('a screen that was added first switches to the form added later', function connectsLaterForm() {
  add('sign-in-screen')

  expect(readScreen()).toContain("from 'touchmade/sign-in-form'")

  add('sign-in-form')

  expect(readScreen()).toContain("from './sign-in-form'")
})

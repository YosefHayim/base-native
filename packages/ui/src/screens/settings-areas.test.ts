// An area of the settings screen can be added alone, and the screen then uses it.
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
  app = mkdtempSync(join(tmpdir(), 'touchmade-settings-'))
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
  return readFileSync(join(app, 'ui', 'settings-screen.tsx'), 'utf8')
}

test('the person row is added alone, and the screen then uses that copy', function addsRowThenScreen() {
  add('person-row')

  expect(listCopies()).toEqual(['person-row.tsx'])

  add('settings-screen')

  expect(listCopies()).toEqual(['person-row.tsx', 'settings-screen.tsx'])
  expect(readScreen()).toContain("from './person-row'")
  expect(readScreen()).toContain("from 'touchmade/settings-search'")
  expect(readScreen()).toContain("from 'touchmade/settings-group'")
})

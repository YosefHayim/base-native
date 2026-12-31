// An area of the welcome screen can be added alone, and the screen then uses it.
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
  app = mkdtempSync(join(tmpdir(), 'touchmade-welcome-'))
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

test('the buttons are added alone, and the screen then uses that copy', function addsButtonsThenScreen() {
  add('welcome-buttons')
  add('welcome-screen')

  const copies = readdirSync(join(app, 'ui')).sort()
  const screen = readFileSync(join(app, 'ui', 'welcome-screen.tsx'), 'utf8')

  expect(copies).toEqual(['welcome-buttons.tsx', 'welcome-screen.tsx'])
  expect(screen).toContain("from './welcome-buttons'")
  expect(screen).toContain("from 'touchmade/welcome-pages'")
  expect(screen).toContain("from 'touchmade/page-line'")
})

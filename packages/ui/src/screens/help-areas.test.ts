// An area of the help screen can be added alone, and the screen then uses it.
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
  app = mkdtempSync(join(tmpdir(), 'touchmade-help-'))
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
  return readFileSync(join(app, 'ui', 'help-screen.tsx'), 'utf8')
}

test('the questions are added alone, and the screen then uses that copy', function addsQuestionsThenScreen() {
  add('help-questions')

  expect(listCopies()).toEqual(['help-questions.tsx'])

  add('help-screen')

  expect(listCopies()).toEqual(['help-questions.tsx', 'help-screen.tsx'])
  expect(readScreen()).toContain("from './help-questions'")
  expect(readScreen()).toContain("from 'touchmade/help-search-field'")
  expect(readScreen()).toContain("from 'touchmade/contact-footer'")
})

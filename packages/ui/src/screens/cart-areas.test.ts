// An area of the cart screen can be added alone, and the screen then uses it.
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
  app = mkdtempSync(join(tmpdir(), 'touchmade-cart-'))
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
  return readFileSync(join(app, 'ui', 'cart-screen.tsx'), 'utf8')
}

test('the rows are added alone, and the screen then uses that copy', function addsRowsThenScreen() {
  add('cart-rows')

  expect(listCopies()).toEqual(['cart-rows.tsx'])

  add('cart-screen')

  expect(listCopies()).toEqual(['cart-rows.tsx', 'cart-screen.tsx'])
  expect(readScreen()).toContain("from './cart-rows'")
  expect(readScreen()).toContain("from 'touchmade/cart-total'")
})

test('a screen that was added first switches to the rows added later', function connectsLaterRows() {
  add('cart-screen')

  expect(readScreen()).toContain("from 'touchmade/cart-rows'")

  add('cart-rows')

  expect(readScreen()).toContain("from './cart-rows'")
})

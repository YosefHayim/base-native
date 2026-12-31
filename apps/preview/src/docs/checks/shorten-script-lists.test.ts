import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { shortenScriptLists } from '../../../build-steps/shorten-script-lists.ts'

const FOLDER = '/_expo/static/js/web/'
const SHARED = '__shared-e8690babbe90b770-7ceabe217204d144cec83a5c189b590f.js'
const BUTTON = 'button-218b6a6f97c0ab5f78b4a088fd880732.js'
const ENTRY = 'entry-be57a9322510780ac1af8037b41b85df.js'
const SHORT_SHARED = `${FOLDER}__shared-7ceabe2172.js`
const SHORT_BUTTON = `${FOLDER}button-218b6a6f97.js`

let folder = ''

function writeBuiltFile(path: string, text: string) {
  writeFileSync(join(folder, path), text)
}

function readBuiltFile(path: string) {
  return readFileSync(join(folder, path), 'utf8')
}

// The entry as Expo writes it: a list of scripts for each page.
async function buildSmallSite() {
  folder = mkdtempSync(join(tmpdir(), 'touchmade-scripts-'))
  mkdirSync(join(folder, FOLDER), { recursive: true })
  mkdirSync(join(folder, 'components'))

  const forButton = JSON.stringify([FOLDER + SHARED, FOLDER + BUTTON])
  const forOthers = JSON.stringify([FOLDER + SHARED])

  writeBuiltFile(FOLDER + SHARED, 'shared()')
  writeBuiltFile(FOLDER + BUTTON, 'button()')
  writeBuiltFile(
    FOLDER + ENTRY,
    `page("button",${forButton});page("others",${forOthers});`,
  )
  writeBuiltFile(
    'components/button.html',
    `<script defer="" src="${FOLDER}${SHARED}"></script>`,
  )

  await shortenScriptLists(folder)
}

function removeSmallSite() {
  rmSync(folder, { recursive: true })
}

function readListsOfPages() {
  const lists: Record<string, string[]> = {}
  const runEntry = new Function(
    'page',
    readBuiltFile(`${FOLDER}entry-be57a93225.js`),
  )

  runEntry(function notePage(name: string, scripts: string[]) {
    lists[name] = scripts
  })

  return lists
}

function describeScriptLists() {
  beforeAll(buildSmallSite)
  afterAll(removeSmallSite)

  test('every page still loads its own scripts, under their short names', function keepsLists() {
    expect(readListsOfPages()).toEqual({
      button: [SHORT_SHARED, SHORT_BUTTON],
      others: [SHORT_SHARED],
    })
    expect(readBuiltFile(SHORT_SHARED)).toBe('shared()')
    expect(readBuiltFile(SHORT_BUTTON)).toBe('button()')
  })

  test('a built page asks for the short name too', function renamesInPages() {
    expect(readBuiltFile('components/button.html')).toBe(
      `<script defer="" src="${SHORT_SHARED}"></script>`,
    )
  })

  test('the name of a script that many pages share is sent once', function writesOnce() {
    const entry = readBuiltFile(`${FOLDER}entry-be57a93225.js`)

    expect(entry.split('__shared-7ceabe2172').length - 1).toBe(1)
  })
}

describe('the lists of scripts in the built site', describeScriptLists)

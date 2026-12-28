import ts from 'typescript'
import { describe, expect, test } from 'vitest'

import { catalogueEntries, pickLiveEntries } from '../catalogue'
import { appFolder, listTypeProblems } from '../list-type-problems'
import { readAnswerPieces } from './answer-pieces'
import type { Answers } from './component-answers'

const TYPE_CHECK_MILLISECONDS = 60_000

const copyFolder = `${appFolder}/src/copy`
const answered = listAnsweredComponents()

function listAnsweredComponents() {
  const found: [name: string, answers: Answers][] = []

  for (const filePath of ts.sys.readDirectory(copyFolder, ['.json'])) {
    const written = ts.sys.readFile(filePath) ?? '{}'
    const copy: { answers?: Answers } = JSON.parse(written)
    const name = filePath.replace(`${copyFolder}/`, '').replace('.json', '')

    // Some components have answers of their own, such as those of a chat.
    if (copy.answers?.goodFor != null) {
      found.push([name, copy.answers])
    }
  }

  return found
}

function namesEveryLinkInItsWords(_name: string, answers: Answers) {
  const { goodFor, betterElsewhere, realData, links } = answers
  const pieces = [goodFor, betterElsewhere, realData].flatMap(
    function toPieces(answer) {
      return readAnswerPieces(answer, links)
    },
  )
  const linkedNames = pieces
    .filter(function isLink(piece) {
      return piece.kind == 'link'
    })
    .map(function readWords(piece) {
      return piece.words
    })

  for (const name of Object.keys(links)) {
    expect(linkedNames).toContain(name)
  }
}

function leadsToRealPages(_name: string, { links }: Answers) {
  const liveEntries = pickLiveEntries(catalogueEntries)
  const componentPaths = liveEntries.map(function readPath(entry): string {
    return entry.href
  })

  for (const address of Object.values(links)) {
    if (address.startsWith('https://') == false) {
      expect(componentPaths).toContain(address)
    }
  }
}

function everyCodeSampleCompiles() {
  const samples = new Map<string, string>()

  for (const [name, { realDataCode }] of answered) {
    if (realDataCode != null) {
      samples.set(`${appFolder}/src/answers/${name}.tsx`, realDataCode)
    }
  }

  expect(samples.size).toBeGreaterThan(0)
  expect(listTypeProblems(samples)).toEqual([])
}

function describeAnswers() {
  test('a name between two marks becomes a link when its address is known, and code otherwise', function readsNames() {
    const pieces = readAnswerPieces('Take `Expo UI` or set `levels`.', {
      'Expo UI': 'https://docs.expo.dev',
    })

    expect(pieces).toEqual([
      { start: 0, words: 'Take ', kind: 'plain', address: '' },
      {
        start: 6,
        words: 'Expo UI',
        kind: 'link',
        address: 'https://docs.expo.dev',
      },
      { start: 14, words: ' or set ', kind: 'plain', address: '' },
      { start: 23, words: 'levels', kind: 'code', address: '' },
      { start: 30, words: '.', kind: 'plain', address: '' },
    ])
  })

  test.each(answered)(
    '%s names every link in its answers',
    namesEveryLinkInItsWords,
  )
  test.each(answered)('%s links to components we have', leadsToRealPages)
  test(
    'the code of every answer compiles in an app',
    everyCodeSampleCompiles,
    TYPE_CHECK_MILLISECONDS,
  )
}

describe('the answers of a component', describeAnswers)

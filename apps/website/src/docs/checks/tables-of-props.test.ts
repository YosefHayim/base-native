// @vitest-environment node

import { readdirSync, readFileSync } from 'node:fs'
import { beforeAll, describe, expect, test } from 'vitest'

import type { ApiRow } from '@/docs/component-page/api-parts'
import { describeWords } from '@/docs/component-page/screen-words'
import { type KitParts, readKitParts } from './kit-props'
import { listPropDifferences, type PropsTable } from './list-prop-differences'

// TypeScript reads the whole kit once.
const READING_TIME = 120_000

const wordsFolder = new URL('../../copy/', import.meta.url)

interface PageWords {
  manualImport: string
  api?: ApiRow[]
  words?: Record<string, { notes: string }>
}

let kitParts: KitParts = new Map()

function readTable(pageName: string): PropsTable | null {
  const file = new URL(`${pageName}.json`, wordsFolder)
  const pageWords: PageWords = JSON.parse(readFileSync(file, 'utf8'))

  if (pageWords.api == null) {
    return null
  }

  // "import { Tabs, TabsList } from 'touchmade/tabs'"
  const [, afterBrace = ''] = pageWords.manualImport.split('{')
  const [importedNames = ''] = afterBrace.split('}')
  const [, importPath = ''] = pageWords.manualImport.split("'")

  const mainPart = findMainPart(importedNames.split(','), importPath)
  const rows = [...pageWords.api]

  if (pageName.endsWith('-screen') && pageWords.words != null) {
    const wordsType = mainPart.replace('Screen', 'Words')

    rows.push(...describeWords(wordsType, pageWords.words))
  }

  return { pageName, importPath, mainPart, rows }
}

// SwipeReply in "touchmade/swipe-reply", also when ReplyQuote is imported first.
function findMainPart(importedNames: readonly string[], importPath: string) {
  const fileName = importPath.replace('touchmade/', '').replaceAll('-', '')

  const partNames = importedNames.map(function removeSpaces(importedName) {
    return importedName.trim()
  })

  const partOfFile = partNames.find(function hasNameOfFile(partName) {
    return partName.toLowerCase() == fileName
  })

  return partOfFile ?? partNames[0] ?? ''
}

function findTable(pageName: string) {
  const table = readTable(pageName)

  if (table == null) {
    throw new Error(`${pageName} has no table of props.`)
  }

  return table
}

function listTables() {
  const pageNames = readdirSync(wordsFolder)
    .filter(function holdsWords(fileName) {
      return fileName.endsWith('.json')
    })
    .map(function removeEnding(fileName) {
      return fileName.replace('.json', '')
    })

  return pageNames.map(readTable).filter(function hasTable(table) {
    return table != null
  })
}

function agreesWithTheCode() {
  const differences = listTables().flatMap(function compare(table) {
    return listPropDifferences(table, kitParts)
  })

  expect(differences).toEqual([])
}

function namesAPropThatIsNeeded() {
  const table = findTable('confirm-slider')

  const rows = table.rows.map(function forgetRequired(row) {
    return { ...row, isRequired: row.isRequired && row.name != 'onConfirm' }
  })

  expect(listPropDifferences({ ...table, rows }, kitParts)).toEqual([
    'confirm-slider: ConfirmSlider needs onConfirm, say so in the table.',
  ])
}

function namesAPropThatIsLeftOut() {
  const table = findTable('funnel-chart')

  const rows = table.rows.filter(function isOther(row) {
    return row.name != 'entrance'
  })

  expect(listPropDifferences({ ...table, rows }, kitParts)).toEqual([
    'funnel-chart: FunnelChart has entrance, add it to the table.',
  ])
}

function namesAPropThatIsGone() {
  const table = findTable('tabs')
  const goneRow = {
    name: 'TabsTrigger color',
    kind: 'string',
    isRequired: false,
    notes: '',
  }
  const rows = [...table.rows, goneRow]

  expect(listPropDifferences({ ...table, rows }, kitParts)).toEqual([
    'tabs: TabsTrigger has no color in the code.',
  ])
}

function namesAPartThatIsLeftOut() {
  const table = findTable('accordion')

  const rows = table.rows.filter(function isOther(row) {
    return row.name.startsWith('AccordionItem ') == false
  })

  expect(listPropDifferences({ ...table, rows }, kitParts)).toEqual([
    "accordion: AccordionItem isn't in the table.",
  ])
}

describe('the table of props on a component page', function describeTables() {
  beforeAll(function readKit() {
    kitParts = readKitParts()
  }, READING_TIME)

  test('says the same as the code of the component', agreesWithTheCode)
  test('can’t call a needed prop optional', namesAPropThatIsNeeded)
  test('can’t leave out a prop', namesAPropThatIsLeftOut)
  test('can’t keep a prop that is gone', namesAPropThatIsGone)
  test('can’t leave out a part', namesAPartThatIsLeftOut)
})

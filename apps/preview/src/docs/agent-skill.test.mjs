import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

import copy from '../copy/with-ai.json'
import { componentGroups } from './component-groups'
import { githubUrl, siteUrl } from './docs-urls'

const projectFolder = fileURLToPath(new URL('../../../../', import.meta.url))
const skillFolder = `${projectFolder}skills/touchmade/`
const kitFolder = `${projectFolder}packages/ui/src/`

const ADDRESS_START = 'https://touchmade.dev/'
const IMPORT_START = "from '@/components/ui/"
const ADD_COMMAND = 'npx touchmade add '
const COPIES_FOLDER = 'components/ui/'
const ORIGINALS_FOLDER = 'node_modules/touchmade/src/'
const NAME_LETTERS = 'abcdefghijklmnopqrstuvwxyz-'
const OTHER_STARTS = ['expo-', 'react-native-', '--']

// Letters, from https://agentskills.io/specification.
const LONGEST_DESCRIPTION = 1024

const skillTexts = readdirSync(skillFolder, { recursive: true })
  .filter(function isText(fileName) {
    return fileName.endsWith('.md')
  })
  .map(function readText(fileName) {
    return readFileSync(`${skillFolder}${fileName}`, 'utf8')
  })

const mainText = readFileSync(`${skillFolder}SKILL.md`, 'utf8')
const readme = readFileSync(`${projectFolder}README.md`, 'utf8')
const kitPackage = JSON.parse(
  readFileSync(`${projectFolder}packages/ui/package.json`, 'utf8'),
)

const pageAddresses = componentGroups.flatMap(function listPages({ hrefs }) {
  return hrefs.map(function writeAddress(href) {
    return `${siteUrl}${href}.md`
  })
})

function readName(href) {
  return href.replace('/components/', '')
}

// Every piece of the skill that follows the start, up to one of the ends.
function listAfter(start, ends) {
  return skillTexts.flatMap(function listInText(text) {
    const [, ...pieces] = text.split(start)

    return pieces.map(function cutAtEnd(piece) {
      const places = ends
        .map(function findEnd(end) {
          return piece.indexOf(end)
        })
        .filter(function isThere(place) {
          return place != -1
        })

      return piece.slice(0, Math.min(...places))
    })
  })
}

function findKitFile(name) {
  return [`${name}.tsx`, `${name}.ts`].find(function isInKit(fileName) {
    return existsSync(`${kitFolder}${fileName}`)
  })
}

// The rows under "Need | Group | Start with", without the line of dashes.
function listNeedRows() {
  const tableLines = mainText.split('\n').filter(function isRow(line) {
    return line.startsWith('| ')
  })

  return tableLines.slice(2)
}

function listNamesInGroups(titles) {
  return componentGroups
    .filter(function isNamed({ title }) {
      return titles.includes(title)
    })
    .flatMap(function listNames({ hrefs }) {
      return hrefs.map(readName)
    })
}

test('an agent can load the skill', function canLoad() {
  const [beforeSettings, settings] = mainText.split('---\n')
  const [, description] = settings.split('\ndescription: ')

  expect(beforeSettings).toBe('')
  expect(settings).toContain('\nname: touchmade\n')
  expect(description.length).toBeLessThan(LONGEST_DESCRIPTION)
})

test('every file the skill sends an agent to is there', function hasItsFiles() {
  const linkedFiles = listAfter('](', [')']).filter(function isFile(link) {
    return link.startsWith('https://') == false
  })

  const missingFiles = linkedFiles.filter(function isMissing(fileName) {
    return existsSync(`${skillFolder}${fileName}`) == false
  })

  expect(linkedFiles).toContain('references/app-screens.md')
  expect(missingFiles).toEqual([])
})

test('every address in the skill is a page of the website', function hasPages() {
  const addresses = listAfter(ADDRESS_START, ['\n', '`']).map(
    function writeWhole(end) {
      return `${ADDRESS_START}${end}`
    },
  )

  const unknownAddresses = addresses.filter(function isUnknown(address) {
    return (
      address != `${siteUrl}/llms.txt` &&
      pageAddresses.includes(address) == false
    )
  })

  expect(addresses.length).toBeGreaterThan(1)
  expect(unknownAddresses).toEqual([])
})

test('every add command in the skill names files of the kit', function canAdd() {
  const addedNames = listAfter(ADD_COMMAND, ['\n', '`'])
    .flatMap(function listNames(names) {
      return names.split(' ')
    })
    .filter(function isName(word) {
      return word != '--replace'
    })

  const unknownNames = addedNames.filter(function isUnknown(name) {
    return findKitFile(name) == null
  })

  expect(addedNames).toContain('time-slots')
  expect(unknownNames).toEqual([])
})

test('the skill is written for the main version of today', function isUpToDate() {
  const [mainVersion] = kitPackage.version.split('.')

  expect(mainText).toContain(`written for version ${mainVersion}.`)
})

test('every copied file the skill names is in the kit', function areInKit() {
  const copiedNames = [
    ...listAfter(COPIES_FOLDER, ["'", '`', '\n', ' ']),
    ...listAfter(ORIGINALS_FOLDER, ['\n', ' ']),
  ]
    .filter(function isFile(fileName) {
      return fileName != ''
    })
    .map(function dropEnding(fileName) {
      return fileName.split('.')[0]
    })

  const missingNames = copiedNames.filter(function isMissing(name) {
    return findKitFile(name) == null
  })

  expect(copiedNames).toContain('design-provider')
  expect(missingNames).toEqual([])
})

test('every component the sentences of the skill name is in the kit', function areKnown() {
  const wordsInCode = skillTexts.flatMap(function listWords(text) {
    // Every second piece stands between two marks.
    const sentences = text
      .split('```')
      .filter(function isOutsideCode(_piece, position) {
        return position % 2 == 0
      })
      .join('')

    return sentences.split('`').filter(function isInMarks(_word, position) {
      return position % 2 == 1
    })
  })

  const dashedNames = wordsInCode.filter(function isDashedName(word) {
    const hasOnlyNameLetters = [...word].every(function isNameLetter(letter) {
      return NAME_LETTERS.includes(letter)
    })
    const isPackageOrOption = OTHER_STARTS.some(function isStart(start) {
      return word.startsWith(start)
    })

    return (
      hasOnlyNameLetters && word.includes('-') && isPackageOrOption == false
    )
  })

  const unknownNames = dashedNames.filter(function isUnknown(name) {
    return findKitFile(name) == null
  })

  expect(dashedNames).toContain('checkout-screen')
  expect(unknownNames).toEqual([])
})

test('every import in the skill is exported by its file', function canImport() {
  const importLines = skillTexts.flatMap(function listImports(text) {
    return text.split('\n').filter(function isKitImport(line) {
      return line.includes(IMPORT_START)
    })
  })

  const missingImports = importLines.filter(function isMissing(line) {
    const [, afterBrace] = line.split('{ ')
    const [importedNames] = afterBrace.split(' }')
    const [, afterStart] = line.split(IMPORT_START)
    const [fileName] = afterStart.split("'")
    const source = readFileSync(`${kitFolder}${findKitFile(fileName)}`, 'utf8')

    const areExported = importedNames
      .split(', ')
      .every(function isExported(importedName) {
        return [
          `export function ${importedName}(`,
          `export function ${importedName}<`,
          `export type ${importedName} `,
          `export interface ${importedName} `,
        ].some(function isInFile(start) {
          return source.includes(start)
        })
      })

    return areExported == false
  })

  expect(importLines.length).toBeGreaterThan(5)
  expect(missingImports).toEqual([])
})

test('every group and component to start with exists', function canStart() {
  const groupTitles = componentGroups.map(function readTitle({ title }) {
    return title
  })
  const rows = listNeedRows()

  for (const row of rows) {
    const [, , groupCell, nameCell] = row.split('|')

    const rowGroups = groupCell.split(',').map(function cutSpaces(title) {
      return title.trim()
    })
    const startNames = nameCell.split('`').filter(function isName(piece) {
      return piece.trim() != '' && piece.trim() != ','
    })

    expect(groupTitles).toEqual(expect.arrayContaining(rowGroups))
    expect(listNamesInGroups(rowGroups)).toEqual(
      expect.arrayContaining(startNames),
    )
  }

  expect(rows.length).toBeGreaterThan(5)
})

test('the website and the README add the skill from this repository', function saysHow() {
  const repository = githubUrl.replace('https://github.com/', '')

  expect(copy.skill.command).toBe(`npx skills add ${repository}`)
  expect(readme).toContain(copy.skill.command)
})

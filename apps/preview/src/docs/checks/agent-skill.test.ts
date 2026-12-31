import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { expect, test } from 'vitest'

import {
  findPlaceInGroup,
  listPublishedNames,
} from '../../../../../packages/ui/command/component-copies.ts'
import {
  findComponentFile,
  pickComponentFile,
} from '../../../../../packages/ui/command/component-files.ts'
import copy from '../../copy/with-ai.json'
import { catalogueEntries } from '../catalogue/catalogue'
import { componentGroups } from '../catalogue/component-groups'
import { githubUrl, siteUrl } from '../shell/docs-urls'

const projectFolder = fileURLToPath(new URL('../../../../../', import.meta.url))
const skillFolder = `${projectFolder}skills/touchmade/`
const kitFolder = `${projectFolder}packages/ui/src/`
const websiteFolder = `${projectFolder}apps/preview/`

const ADDRESS_START = 'https://touchmade.dev/'
const ADD_COMMAND = 'npx touchmade add '
const KIT_OPTION = '--kit'
const COPIES_FOLDER = 'components/ui/'
const ORIGINALS_FOLDER = 'node_modules/touchmade/src/'
const NAME_LETTERS = 'abcdefghijklmnopqrstuvwxyz-'
const OTHER_STARTS = ['expo-', 'react-native-', '--']

// Letters, from https://agentskills.io/specification.
const LONGEST_DESCRIPTION = 1024

const skillTexts = readdirSync(skillFolder, {
  recursive: true,
  encoding: 'utf8',
})
  .filter(function isText(fileName) {
    return fileName.endsWith('.md')
  })
  .map(function readText(fileName) {
    return readFileSync(`${skillFolder}${fileName}`, 'utf8')
  })

const mainText = readFileSync(`${skillFolder}SKILL.md`, 'utf8')
const kitPackage = JSON.parse(
  readFileSync(`${projectFolder}packages/ui/package.json`, 'utf8'),
)

const pageAddresses = catalogueEntries.map(function writeAddress({ href }) {
  return `${siteUrl}${href}.md`
})

// Every piece of the skill that follows the start, up to one of the ends.
function listAfter(start: string, ends: string[]) {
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

// The same search as the add command, so a name without its folder is enough.
function isMissingInKit(name: string) {
  return pickComponentFile(name, kitFolder) == null
}

// The rows under "Need | Group | Start with", without the line of dashes.
function listNeedRows() {
  const tableLines = mainText.split('\n').filter(function isRow(line) {
    return line.startsWith('| ')
  })

  return tableLines.slice(2)
}

function listNamesInGroups(titles: string[]) {
  return componentGroups
    .filter(function isNamed({ title }) {
      return titles.includes(title)
    })
    .flatMap(function listNames({ components }) {
      return components.map(function readName({ href }) {
        return href.replace('/components/', '')
      })
    })
}

test('an agent can load the skill', function canLoad() {
  const [beforeSettings, settings = ''] = mainText.split('---\n')
  const [, description] = settings.split('\ndescription: ')

  expect(beforeSettings).toBe('')
  expect(settings).toContain('\nname: touchmade\n')
  expect(description?.length).toBeLessThan(LONGEST_DESCRIPTION)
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
  const addresses = listAfter(ADDRESS_START, ['\n', '`', ')']).map(
    function writeWhole(end) {
      return `${ADDRESS_START}${end}`
    },
  )

  const unknownAddresses = addresses.filter(function isUnknown(address) {
    const pageName = address.replace(ADDRESS_START, '')
    const pageFile = `${websiteFolder}src/app/(docs)/${pageName}.tsx`

    return (
      address != `${siteUrl}/llms.txt` &&
      pageAddresses.includes(address) == false &&
      existsSync(pageFile) == false
    )
  })

  expect(addresses.length).toBeGreaterThan(1)
  expect(unknownAddresses).toEqual([])
})

test('every add command in the skill names files of the kit', function canAdd() {
  const addedNames = listAfter(ADD_COMMAND, ['\n', '`'])
    .filter(function addsByName(words) {
      return words.startsWith(KIT_OPTION) == false
    })
    .flatMap(function listNames(words) {
      return words.split(' ')
    })
    .filter(function isName(word) {
      return word.startsWith('--') == false
    })

  expect(addedNames).toContain('time-slots')
  expect(addedNames.filter(isMissingInKit)).toEqual([])
})

test('the skill is written for the main version of today', function isUpToDate() {
  const [mainVersion] = kitPackage.version.split('.')

  expect(mainText).toContain(`written for version ${mainVersion}.`)
})

// "buttons/button", the place of the button in an app from version 4.
function findPlaceInOldApp(name: string) {
  const kitFile = pickComponentFile(name, kitFolder)

  if (kitFile == null) {
    return null
  }

  const [placeWithoutEnding] = findPlaceInGroup(kitFile).split('.tsx')

  return placeWithoutEnding?.replace(kitFolder, '')
}

test('every copied file the skill names is in the same group of the kit', function areInKit() {
  const copiedPaths = [
    ...listAfter(COPIES_FOLDER, ["'", '`', '\n', ' ']),
    ...listAfter(ORIGINALS_FOLDER, ['\n', ' ']),
  ].filter(function isFile(path) {
    return path != ''
  })

  // An import leaves out the ending, and a command doesn't. An app has a copied
  // file without its folder, and app-design.tsx is written by init. The originals
  // are those of 5.0.0 and before, which had the folders of an app from version 4.
  const missingPaths = copiedPaths.filter(function isMissing(path) {
    const [place = ''] = path.split('.')
    const name = basename(place)
    const isInAGroup = place != name

    // The skill also names a whole group: "components/ui/design/".
    if (place.endsWith('/')) {
      return existsSync(`${kitFolder}${place}`) == false
    }

    if (isInAGroup) {
      return findPlaceInOldApp(name) != place
    }

    return name != 'app-design' && isMissingInKit(name)
  })

  expect(copiedPaths).toContain('button')
  expect(missingPaths).toEqual([])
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

  expect(dashedNames).toContain('checkout-screen')
  expect(dashedNames.filter(isMissingInKit)).toEqual([])
})

// Each piece of code in the skill, as a file of an app with the whole kit.
function listCodeFiles() {
  const codes = skillTexts.flatMap(function listCodes(text) {
    const [, ...pieces] = text.split('```tsx\n')

    return pieces.map(function cutAtEnd(piece) {
      const [code = ''] = piece.split('```')

      return code
    })
  })

  return new Map(
    codes.map(function nameFile(code, position) {
      return [`${websiteFolder}code-in-skill-${position + 1}.tsx`, code]
    }),
  )
}

// An app has every copied file in one folder, the kit in many.
function listCopiedPlaces() {
  const places = listPublishedNames().map(function findCopy(name) {
    return [`@/components/ui/${name}`, [findComponentFile(name, kitFolder)]]
  })

  return Object.fromEntries(places)
}

function findTypeMistakes(codeFiles: Map<string, string>) {
  const { options } = ts.parseJsonConfigFileContent(
    {
      extends: 'expo/tsconfig.base',
      compilerOptions: {
        strict: true,
        paths: listCopiedPlaces(),
      },
      files: [],
    },
    ts.sys,
    websiteFolder,
  )

  // The website has no vibration, so this package isn't installed here.
  const missingPackageFile = `${websiteFolder}missing-package.d.ts`
  const writtenFiles = new Map([
    ...codeFiles,
    [missingPackageFile, "declare module 'expo-haptics'"],
  ])

  const host = ts.createCompilerHost(options)
  const readSourceFile = host.getSourceFile

  host.getSourceFile = function readWrittenFile(
    fileName,
    languageVersion,
    ...settings
  ) {
    const code = writtenFiles.get(fileName)

    if (code == null) {
      return readSourceFile(fileName, languageVersion, ...settings)
    }

    // true: each part of the code knows the part around it.
    return ts.createSourceFile(fileName, code, languageVersion, true)
  }

  // A component brings its own words into createLanguage, once an app has it.
  const weekStripFile = findComponentFile('week-strip', kitFolder)
  const program = ts.createProgram(
    [...writtenFiles.keys(), weekStripFile],
    options,
    host,
  )

  return [...codeFiles.keys()].flatMap(function readMistakes(fileName) {
    const sourceFile = program.getSourceFile(fileName)

    return [
      ...program.getSyntacticDiagnostics(sourceFile),
      ...program.getSemanticDiagnostics(sourceFile),
    ].map(function writeMistake({ messageText }) {
      return ts.flattenDiagnosticMessageText(messageText, ' ')
    })
  })
}

test('the code in the skill has no wrong import, prop or word', function hasRightTypes() {
  const codeFiles = listCodeFiles()

  expect(codeFiles.size).toBeGreaterThan(5)
  expect(findTypeMistakes(codeFiles)).toEqual([])
}, 60_000)

test('every group and component to start with exists', function canStart() {
  const groupTitles = componentGroups.map(function readTitle({ title }) {
    return title
  })
  const rows = listNeedRows()

  for (const row of rows) {
    const [, , groupCell, nameCell] = row.split('|')

    if (groupCell == undefined || nameCell == undefined) {
      throw new Error(`A row of the skill has too few cells: ${row}`)
    }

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

test('the website adds the skill from this repository', function saysHow() {
  const repository = githubUrl.replace('https://github.com/', '')

  expect(copy.skill.command).toBe(`npx skills add ${repository}`)
})

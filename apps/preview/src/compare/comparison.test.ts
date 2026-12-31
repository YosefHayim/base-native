import { readFileSync } from 'node:fs'

import { describe, expect, test } from 'vitest'
import kit from '../../../../packages/ui/package.json'
import { writeComparisonText } from '../../build-steps/comparison.ts'
import {
  copiedButtonFile,
  writeCopiedButton,
} from '../../build-steps/copied-button.ts'
import { componentGroups } from '../docs/catalogue/component-groups'
import { comparison } from './comparison'
import facts from './library-facts.json'
import { columnsOfParts } from './twelve-parts'
import words from './words.json'

const DIGITS = '0123456789'

// These differ for each library, so the page fills them in where it draws one.
const FILLED_BY_THE_PAGE = ['package', 'library', 'count']

function listNumbers(text: string) {
  const onlyNumbers = [...text].map(function keepDigit(letter) {
    if (DIGITS.includes(letter)) {
      return letter
    }

    return ' '
  })

  return onlyNumbers
    .join('')
    .split(' ')
    .filter(function isNumber(part) {
      return part != ''
    })
}

// Every text in a list of words, however deep it lies.
function listTexts(entry: unknown): string[] {
  if (typeof entry == 'string') {
    return [entry]
  }

  if (typeof entry == 'object' && entry != null) {
    return Object.values(entry).flatMap(listTexts)
  }

  return []
}

function describeComparison() {
  test('no text of the page types a number of its own', function readsNumbersFromFacts() {
    expect(listNumbers(JSON.stringify(words))).toEqual([])
  })

  test('every number that a text asks for is in the facts', function fillsEveryNumber() {
    const knownNames = [
      ...Object.keys(comparison.numbers),
      ...FILLED_BY_THE_PAGE,
    ]

    for (const text of listTexts(words)) {
      const [, ...startsWithName] = text.split('{')

      for (const start of startsWithName) {
        const [name] = start.split('}')

        expect(knownNames, text).toContain(name)
      }
    }
  })

  // Failed? Count the packages again: the kit needs another one now.
  test('our packages name everything that the kit needs beside React Native', function namesOurNeeds() {
    const neededPackages = Object.keys(kit.peerDependencies).filter(
      function isExtra(name) {
        return name != 'react' && name != 'react-native'
      },
    )

    expect(kit).not.toHaveProperty('dependencies')

    for (const neededPackage of [kit.name, ...neededPackages]) {
      const isNamed = facts.touchmade.packageNames.some(
        function isThisPackage(packageName) {
          return packageName.startsWith(`${neededPackage}@`)
        },
      )

      expect(isNamed, neededPackage).toBe(true)
    }
  })

  test('our own components and screens are the ones of the kit', function countsTheKit() {
    const pages = componentGroups.flatMap(function listPages(group) {
      return group.components
    })
    const { components, screens } = comparison.numbers

    expect(components + screens).toBe(pages.length)
    expect(facts.touchmade).not.toHaveProperty('components')
  })

  test('every library says where its numbers and answers were read', function namesSources() {
    for (const library of comparison.libraries) {
      const { name, website, componentsSource, codeSource, webSource } = library

      for (const address of [
        website,
        componentsSource,
        codeSource,
        webSource,
      ]) {
        expect(address.startsWith('https://'), name).toBe(true)
      }
    }

    for (const { name, source } of facts.smallerSets) {
      expect(source.startsWith('https://'), name).toBe(true)
    }

    expect(comparison.numbers.checkedOn).toBe('31 December 2026')
    expect(comparison.numbers.countedIn).toBe('December 2026')
  })

  // A guide often names only the first packages. The rest is imported by the
  // copied files, so those have to be read too.
  test('a library that copies code says where we read what its files need', function namesWhatFilesNeed() {
    const copyingLibraries = facts.otherLibraries.filter(function copiesCode({
      code,
    }) {
      return code.startsWith('Copied code')
    })

    expect(copyingLibraries.length).toBeGreaterThan(1)

    for (const { name, packagesSource } of copyingLibraries) {
      expect(packagesSource?.startsWith('https://'), name).toBe(true)
    }
  })

  test('a library that ends or rests says so in its own words', function showsNotices() {
    const text = writeComparisonText('https://touchmade.dev/compare')
    const noticedLibraries = comparison.libraries.filter(function hasNotice({
      notice,
    }) {
      return notice != null
    })
    const names = noticedLibraries.map(function readName({ name }) {
      return name
    })

    expect(names).toEqual(['NativeBase', 'React Native Material'])

    for (const { name, notice } of noticedLibraries) {
      expect(notice?.source.startsWith('https://'), name).toBe(true)
      expect(text).toContain(`([${notice?.text}](${notice?.source}))`)
    }
  })

  test('a stack has as many parcels as its library adds packages', function drawsEveryPackage() {
    expect(comparison.stacks.length).toBeGreaterThan(1)

    for (const { name, packages, packageNames } of comparison.stacks) {
      expect(new Set(packageNames).size, name).toBe(packages)
    }
  })

  test('the twelve libraries on the page are the twelve that were counted', function namesTheSameTwelve() {
    const shownPackages = columnsOfParts.flat().map(function readPackage(part) {
      return part.otherPackage
    })

    expect(shownPackages).toHaveLength(12)
    expect(shownPackages.sort()).toEqual(facts.twelveLibraries.installs.sort())
  })

  // Failed? Run `pnpm --filter preview facts` to write it again.
  test('the shown button is the file that the command copies', function showsTheCopiedFile() {
    expect(readFileSync(copiedButtonFile, 'utf8')).toBe(writeCopiedButton())
  })

  test('the text for assistants has a row for every library, with its sources', function hasEveryRow() {
    const text = writeComparisonText('https://touchmade.dev/compare')

    for (const {
      name,
      website,
      components,
      packages,
    } of comparison.libraries) {
      expect(text).toContain(`| [${name}](${website})`)
      expect(text).toContain(` | [${components}](`)
      expect(text).toContain(`) | ${packages} | [`)
    }

    expect(text).not.toContain('{')
  })
}

describe('the comparison with other libraries', describeComparison)

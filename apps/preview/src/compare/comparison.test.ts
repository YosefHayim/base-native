import { readFileSync } from 'node:fs'

import { describe, expect, test } from 'vitest'
import { writeComparisonText } from '../../build-steps/comparison.ts'
import {
  copiedButtonFile,
  writeCopiedButton,
} from '../../build-steps/copied-button.ts'
import { componentGroups } from '../docs/catalogue/component-groups'
import { comparison, writeWithNumbers } from './comparison'
import facts from './library-facts.json'
import { columnsOfParts } from './twelve-parts'
import words from './words.json'

const DIGITS = '0123456789'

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

function describeComparison() {
  test('no text of the page types a number of its own', function readsNumbersFromFacts() {
    expect(listNumbers(JSON.stringify(words))).toEqual([])
  })

  test('every number that a text asks for is in the facts', function fillsEveryNumber() {
    const { packages, parts, ...otherWords } = words
    const filledText = writeWithNumbers(JSON.stringify(otherWords))
    const filledTitles = writeWithNumbers(packages.title + parts.ourPackages)

    // JSON has brackets of its own. A number that is missing keeps its name.
    for (const name of Object.keys(comparison.numbers)) {
      expect(filledText + filledTitles).not.toContain(`{${name}}`)
    }

    expect(filledTitles).not.toContain('{')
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
      expect(text).toContain(`| [${name}](${website}) | [${components}](`)
      expect(text).toContain(`) | ${packages} | [`)
    }

    expect(text).not.toContain('{')
  })
}

describe('the comparison with other libraries', describeComparison)

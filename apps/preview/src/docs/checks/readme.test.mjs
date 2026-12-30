import { existsSync, readFileSync } from 'node:fs'

import { describe, expect, test } from 'vitest'
import { readmeFile, writeReadme } from '../../../built-site/readme.mjs'
import { drawReadmePictures } from '../../../built-site/readme-art/pictures.mjs'
import { catalogueEntries } from '../catalogue/catalogue'
import comparison from '../catalogue/other-libraries.json'

const readme = readFileSync(readmeFile, 'utf8')
const repositoryFolder = new URL('../../../../../', import.meta.url)

function readAddressesAfter(mark) {
  return readme
    .split(mark)
    .slice(1)
    .map(function readAddress(part) {
      return part.split(')')[0].split('"')[0]
    })
}

function describeReadme() {
  // Failed? Run `pnpm --filter preview facts` to write it again.
  test('every number and name is up to date with the kit', function isUpToDate() {
    expect(readme).toBe(writeReadme())
  })

  test('its first sentence says how many components have a page', function startsWithTheCount() {
    expect(readme).toContain(
      `Touchmade is a library of ${catalogueEntries.length} components`,
    )
  })

  // Failed? Then the README may not say that Touchmade has the most.
  test('no library in the comparison has as many components', function hasTheMost() {
    const counts = comparison.libraries.map(function readCount({ components }) {
      return components
    })

    expect(Math.max(...counts)).toBeLessThan(catalogueEntries.length)
  })

  test('its pictures and files are in the repository', function hasItsFiles() {
    const pictures = readAddressesAfter('touchmade/touchmade/raw/main/')
    const files = readAddressesAfter('touchmade/touchmade/blob/main/')

    expect(pictures).toHaveLength(12)

    for (const path of [...pictures, ...files]) {
      expect(existsSync(new URL(path, repositoryFolder)), path).toBe(true)
    }
  })

  // Failed? Run `pnpm --filter preview facts` to draw them again.
  test('its pictures show the current number of components', function areUpToDate() {
    for (const { file, svg } of drawReadmePictures()) {
      const path = new URL(`.github/readme/${file}`, repositoryFolder)

      expect(readFileSync(path, 'utf8'), file).toBe(svg)
    }
  })

  // npm shows the README without the repository around it.
  test('every link and picture works outside the repository too', function hasWholeAddresses() {
    const addresses = [
      ...readAddressesAfter(']('),
      ...readAddressesAfter('src="'),
      ...readAddressesAfter('srcset="'),
    ]

    for (const address of addresses) {
      expect(address.startsWith('https://'), address).toBe(true)
    }
  })
}

describe('README', describeReadme)

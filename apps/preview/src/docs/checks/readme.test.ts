import { existsSync, readFileSync } from 'node:fs'

import { describe, expect, test } from 'vitest'
import { comparison } from '../../../build-steps/comparison.ts'
import { readmeFile, writeReadme } from '../../../build-steps/readme.ts'
import { drawReadmePictures } from '../../../build-steps/readme-art/pictures.ts'
import { catalogueEntries } from '../catalogue/catalogue'

const readme = readFileSync(readmeFile, 'utf8')
const repositoryFolder = new URL('../../../../../', import.meta.url)

function readAddressesAfter(mark: string) {
  return readme
    .split(mark)
    .slice(1)
    .map(function readAddress(part) {
      const [beforeBracket = ''] = part.split(')')
      const [address = ''] = beforeBracket.split('"')

      return address
    })
}

function describeReadme() {
  // Failed? Run `pnpm --filter preview facts` to write it again.
  test('every number and name is up to date with the kit', function isUpToDate() {
    expect(readme).toBe(writeReadme())
  })

  test('its opening says how many components have a page', function opensWithTheCount() {
    expect(readme).toContain(
      `Its ${catalogueEntries.length} components and screens`,
    )
  })

  test('it says the same numbers as the page that compares the libraries', function agreesWithThePage() {
    const { numbers } = comparison

    expect(readme).toContain(
      `**${numbers.components} components and ${numbers.screens} whole screens**`,
    )
    expect(readme).toContain(
      `**${numbers.packages} packages in a new Expo app**`,
    )
    expect(readme).toContain(
      `[See Touchmade beside ${numbers.otherLibraries} other libraries](https://touchmade.dev/compare)`,
    )
  })

  test('the numbers of other libraries say in which month they were counted', function namesTheMonth() {
    const { countedIn } = comparison.numbers
    const month = `Counted in ${countedIn}`

    expect(readme).toContain(`added to a new Expo app in ${countedIn}: `)
    expect(readme).toContain(`for the whole set, counted in ${countedIn}`)

    const comparePictures = drawReadmePictures().filter(
      function showsLibraries({ file }) {
        return file.startsWith('compare-')
      },
    )

    expect(comparePictures).toHaveLength(2)

    for (const { file, svg } of comparePictures) {
      expect(svg, file).toContain(
        `<title>Packages added to a new Expo app. ${month}</title>`,
      )
    }
  })

  test('its pictures and files are in the repository', function hasItsFiles() {
    const pictures = readAddressesAfter('touchmade/touchmade/raw/main/')
    const files = readAddressesAfter('touchmade/touchmade/blob/main/')

    expect(pictures).toHaveLength(6)

    for (const path of [...pictures, ...files]) {
      expect(existsSync(new URL(path, repositoryFolder)), path).toBe(true)
    }
  })

  // Failed? Run `pnpm --filter preview facts` to draw them again.
  test('its pictures are the ones the generator draws', function areUpToDate() {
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

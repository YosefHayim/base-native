import { readdirSync, readFileSync, statSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { catalogueEntries } from '../src/docs/catalogue/catalogue.ts'
import { siteUrl } from '../src/docs/shell/docs-urls.ts'
import { listPagesForSearch } from './built-pages.mjs'
import { builtFolder, openBuiltSite } from './open-built-site.mjs'
import { readPagesWithoutScripts } from './read-pages.mjs'

// WhatsApp leaves out a picture that is larger.
const LARGEST_PICTURE_BYTES = 300_000

const componentNames = catalogueEntries.map(function readName({ href }) {
  return href.replace('/components/', '')
})

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function readBuiltFile(path) {
  return readFileSync(`${builtFolder}${path}`, 'utf8')
}

// Runs in the browser.
function readDescription() {
  const description = document.querySelector('meta[name="description"]')

  return { description: description.content }
}

function describePicturesAndTexts() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('the site stands at the top of its own address, and so do its files', function standsAtTheTop() {
    const frontPage = readBuiltFile('/index.html')

    expect(new URL(siteUrl).pathname).toBe('/')
    expect(frontPage).toContain('src="/_expo/')
    expect(frontPage).toContain('href="/components"')
  })

  test('there is a picture of the site and of every component, small enough for WhatsApp', function hasEveryPicture() {
    const pictures = readdirSync(`${builtFolder}/pictures`)
    const expectedPictures = ['site', ...componentNames].map(
      function nameFile(name) {
        return `${name}.jpg`
      },
    )

    expect(pictures.sort()).toEqual(expectedPictures.sort())

    for (const picture of pictures) {
      const { size } = statSync(`${builtFolder}/pictures/${picture}`)

      expect(size, picture).toBeLessThan(LARGEST_PICTURE_BYTES)
    }
  })

  test('every component has a text with its install command, sample and settings', function hasEveryText() {
    for (const name of componentNames) {
      const text = readBuiltFile(`/components/${name}.md`)

      expect(text, name).toContain('\n## Installation\n\n```sh\nnpx ')
      expect(text, name).toContain('\n## Usage\n\n```tsx\nimport ')
      expect(text, name).toContain('\n## API reference\n')
      expect(text, name).toContain('\n- `')
      expect(text, name).not.toContain('\nundefined\n')
    }
  })

  test('the list for assistants has one line with a link to every component', function listsEveryComponent() {
    const list = readBuiltFile('/llms.txt')
    const [title, , summary] = list.split('\n')
    const listedTexts = list.split('\n').filter(function isComponent(line) {
      return line.startsWith('- [') && line.includes('.md): ')
    })

    expect(title.startsWith('# ')).toBe(true)
    expect(summary.startsWith('> ')).toBe(true)
    expect(listedTexts).toHaveLength(componentNames.length)

    for (const name of componentNames) {
      const text = readBuiltFile(`/components/${name}.md`)
      const pageTitle = text.split('\n')[0].replace('# ', '')

      expect(list, name).toContain(
        `- [${pageTitle}](${siteUrl}/components/${name}.md): `,
      )
    }
  })

  test('the list for assistants leads to every other page too', async function leadsToEveryPage() {
    const pagesForSearch = await listPagesForSearch()
    const otherPaths = pagesForSearch
      .map(function readPath({ address }) {
        return address
      })
      .filter(function isOtherPage(path) {
        return path != '/' && path.startsWith('/components') == false
      })
    const otherPages = await readPagesWithoutScripts({
      site,
      paths: otherPaths,
      readPage: readDescription,
    })
    const list = readBuiltFile('/llms.txt')

    expect(otherPages.length).toBeGreaterThan(0)

    for (const { path, description } of otherPages) {
      expect(list).toContain(`](${siteUrl}${path}): ${description}`)
    }
  })
}

describe('pictures and texts of the built site', describePicturesAndTexts)

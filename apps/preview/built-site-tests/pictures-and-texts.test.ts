import { readdirSync, readFileSync, statSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { listPagesForSearch } from '../build-steps/built-pages.ts'
import { writeComparisonText } from '../build-steps/comparison.ts'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'
import { readPagesWithoutScripts } from '../build-steps/read-pages.ts'
import { catalogueEntries } from '../src/docs/catalogue/catalogue.ts'
import { siteUrl } from '../src/docs/shell/docs-urls.ts'

// WhatsApp leaves out a picture that is larger.
const LARGEST_PICTURE_BYTES = 300_000

const componentNames = catalogueEntries.map(function readName({ href }) {
  return href.replace('/components/', '')
})

const guides = [
  '/why',
  '/getting-started',
  '/first-screen',
  '/with-ai',
  '/your-code',
]

const pagesWithText = [...guides, '/compare']

// These have a text of their own, so there the list leads to that text.
function writeListedAddress(path: string) {
  if (pagesWithText.includes(path)) {
    return `${siteUrl}${path}.md`
  }

  return `${siteUrl}${path}`
}

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function readBuiltFile(path: string) {
  return readFileSync(`${builtFolder}${path}`, 'utf8')
}

// Runs in the browser.
function readDescription() {
  const description = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]',
  )

  if (description == null) {
    throw new Error('The page has no description')
  }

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

  test('there is a picture of the site, of the comparison and of every component, small enough for WhatsApp', function hasEveryPicture() {
    const pictures = readdirSync(`${builtFolder}/pictures`)
    const expectedPictures = ['site', 'compare', ...componentNames].map(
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

  test('every guide has a text with all its sections, its links and its code', async function hasEveryGuide() {
    const list = readBuiltFile('/llms.txt')
    const page = await site.browser.newPage()

    for (const guide of guides) {
      const text = readBuiltFile(`${guide}.md`)

      await page.goto(`${site.address}${guide}`)

      const titles = await page
        .locator('[data-testid="guide-section"] > h2')
        .allTextContents()

      expect(titles.length, guide).toBeGreaterThan(2)

      for (const title of titles) {
        expect(text, guide).toContain(
          `\n## ${title.replace(/^(\d+)\s+/, '$1. ')}\n`,
        )
      }

      const samples = await page
        .locator('#guide-sections [data-testid="code"]')
        .allTextContents()

      for (const sample of samples) {
        expect(text, guide).toContain(`\n${sample}\n\`\`\``)
      }

      expect(text, guide).toContain(`\nThe page: ${siteUrl}${guide}\n`)
      expect(text, guide).toMatch(/\]\(https:/)
      expect(text, guide).not.toContain('undefined')
      expect(text, guide).not.toContain('](/')
      expect(list, guide).toContain(`](${siteUrl}${guide}.md): `)
    }
  })

  test('the text of the comparison is the one that is written from the facts', function hasComparison() {
    const text = readBuiltFile('/compare.md')

    expect(text).toBe(writeComparisonText(`${siteUrl}/compare`))
    expect(text).toContain(`The page: ${siteUrl}/compare`)
  })

  test('the text of a guide holds every choice, not only the one that is open', function holdsEveryChoice() {
    const text = readBuiltFile('/your-code.md')

    expect(text).toContain('\n### One place\n')
    expect(text).toContain('\n### Your button\n')
    expect(text).toContain('\n### --overwrite\n')
    expect(text).toContain('+       height: design.controlHeight,')
  })

  test('the list for assistants has one line with a link to every component', function listsEveryComponent() {
    const list = readBuiltFile('/llms.txt')
    const [title, , summary] = list.split('\n')
    const listedTexts = list.split('\n').filter(function isComponent(line) {
      return (
        line.startsWith(`- [`) &&
        line.includes(`${siteUrl}/components/`) &&
        line.includes('.md): ')
      )
    })

    if (title == undefined || summary == undefined) {
      throw new Error('The list for assistants has no title or summary')
    }

    expect(title.startsWith('# ')).toBe(true)
    expect(summary.startsWith('> ')).toBe(true)
    expect(listedTexts).toHaveLength(componentNames.length)

    for (const name of componentNames) {
      const text = readBuiltFile(`/components/${name}.md`)
      const [firstLine] = text.split('\n')

      if (firstLine == undefined) {
        throw new Error(`The text of ${name} is empty`)
      }

      const pageTitle = firstLine.replace('# ', '')

      expect(list, name).toContain(
        `- [${pageTitle}](${siteUrl}/components/${name}.md): `,
      )
    }
  })

  test('the list for assistants says that paid work may not be copied, and what to offer instead', function explainsPaidWork() {
    const list = readBuiltFile('/llms.txt')
    const [, afterTitle] = list.split('### Premium apps and components\n')

    if (afterTitle == undefined) {
      throw new Error('The list for assistants says nothing about paid work')
    }

    const [paidWork] = afterTitle.split('\n### ')

    expect(paidWork).toContain('free under the MIT license')
    expect(paidWork).toContain('The license doesn’t allow copying them')
    expect(paidWork).toContain(`${siteUrl}/pricing`)
    expect(paidWork).toContain(`${siteUrl}/license`)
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
      expect(list).toContain(`](${writeListedAddress(path)}): ${description}`)
    }
  })
}

describe('pictures and texts of the built site', describePicturesAndTexts)

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { siteUrl } from '../src/docs/docs-urls.ts'
import { builtFolder, openBuiltSite } from './open-built-site.mjs'

// WhatsApp leaves out a picture that is larger.
const LARGEST_PICTURE_BYTES = 300_000

const catalogueFile = readFileSync(
  new URL('../src/docs/catalogue.ts', import.meta.url),
  'utf8',
)

// Every address of the catalogue stands once in its type: | '/components/tabs'
const componentNames = catalogueFile
  .split("  | '/components/")
  .slice(1)
  .map(function readName(afterStart) {
    return afterStart.split("'")[0]
  })

const pages = [
  { path: '/index', address: '/', picture: 'site' },
  { path: '/components/index', address: '/components', picture: 'site' },
  { path: '/design', address: '/design', picture: 'site' },
  { path: '/getting-started', address: '/getting-started', picture: 'site' },
  { path: '/privacy', address: '/privacy', picture: 'site' },
  { path: '/terms', address: '/terms', picture: 'site' },
  { path: '/license', address: '/license', picture: 'site' },
  { path: '/refunds', address: '/refunds', picture: 'site' },
  ...componentNames.map(function describePage(name) {
    return {
      path: `/components/${name}`,
      address: `/components/${name}`,
      picture: name,
    }
  }),
]

let site
let page

async function openSite() {
  site = await openBuiltSite()

  const context = await site.browser.newContext({ javaScriptEnabled: false })
  page = await context.newPage()
}

async function closeSite() {
  await site.close()
}

function readBuiltFile(path) {
  return readFileSync(`${builtFolder}${path}`, 'utf8')
}

// Runs in the browser. A tag that is missing or there twice shows in the list.
function readShareTags() {
  const tags = document.querySelectorAll(
    'meta[property="og:title"], meta[property="og:url"], meta[property="og:image"], meta[name="twitter:card"]',
  )

  return [...tags].map(function readTag(tag) {
    return tag.content
  })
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

  test('every shared page shows its title, its full address and its own picture', async function showsAPicture() {
    for (const shared of pages) {
      await page.goto(`${site.address}${shared.path}`)

      const shareTags = await page.evaluate(readShareTags)

      expect(shareTags, shared.path).toEqual([
        expect.any(String),
        `${siteUrl}${shared.address}`,
        `${siteUrl}/pictures/${shared.picture}.jpg`,
        'summary_large_image',
      ])
      expect(shareTags[0], shared.path).not.toBe('')
    }
  }, 120_000)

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
}

describe('pictures and texts of the built site', describePicturesAndTexts)

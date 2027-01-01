import type { BrowserContext, Route } from 'playwright'

import type { BuiltSite } from './open-built-site.ts'

// So many windows read the pages at the same time.
const WINDOW_NUMBERS = [0, 1, 2, 3]

// What every read page says, next to the words that were wanted from it.
interface PageAnswer {
  path: string
  status: number
  html: string
}

// Whoever reads only words and links needs no pictures, fonts and styles.
export async function loadOnlyThePage(route: Route) {
  if (route.request().resourceType() == 'document') {
    await route.continue()
    return
  }

  await route.abort()
}

async function readSomePages<PageWords extends object>({
  context,
  siteAddress,
  paths,
  readPage,
}: {
  context: BrowserContext
  siteAddress: string
  paths: string[]
  readPage: () => PageWords
}) {
  const page = await context.newPage()
  const readPages: (PageWords & PageAnswer)[] = []

  for (const path of paths) {
    const answer = await page.goto(`${siteAddress}${path}`)

    if (answer == null) {
      throw new Error(`${path} gave no answer.`)
    }

    const words = await page.evaluate(readPage)

    readPages.push({
      ...words,
      path,
      status: answer.status(),
      html: await answer.text(),
    })
  }

  return readPages
}

// Reads the pages as somebody without scripts gets them. "readPage" runs in the
// browser and says what is wanted from each page.
export async function readPagesWithoutScripts<PageWords extends object>({
  site,
  paths,
  readPage,
}: {
  site: BuiltSite
  paths: string[]
  readPage: () => PageWords
}) {
  const context = await site.browser.newContext({ javaScriptEnabled: false })

  await context.route('**/*', loadOnlyThePage)

  const windows = WINDOW_NUMBERS.map(function readItsShare(windowNumber) {
    const itsPaths = paths.filter(function isItsTurn(_path, place) {
      return place % WINDOW_NUMBERS.length == windowNumber
    })

    return readSomePages({
      context,
      siteAddress: site.address,
      paths: itsPaths,
      readPage,
    })
  })

  const pagesOfEachWindow = await Promise.all(windows)

  await context.close()

  return pagesOfEachWindow.flat()
}

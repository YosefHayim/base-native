import { mkdir, readdir } from 'node:fs/promises'
import type { BrowserContext, Page } from 'playwright'

import { type BuiltSite, builtFolder } from './open-built-site.ts'

// So many pages take pictures at the same time.
const PAGE_COUNT = 10

// Controls measure themselves and move into place before the picture.
const SETTLE_MILLISECONDS = 350

async function savePicture(page: Page, pictureName: string) {
  const picture = page.locator(`#picture-${pictureName}`)

  await picture.waitFor()
  // The brand icon is a file of its own, so it can arrive after the words.
  await picture.locator('.picture-brand-icon').evaluate(decodeImage)
  await page.waitForTimeout(SETTLE_MILLISECONDS)
  await page.waitForFunction(hasAllLetters)

  await picture.screenshot({
    path: `${builtFolder}/pictures/${pictureName}.jpg`,
    quality: 90,
  })
}

function decodeImage(image: HTMLImageElement) {
  return image.decode()
}

function hasAllLetters() {
  return document.fonts.status == 'loaded'
}

function showComponent(componentName: string) {
  window.location.hash = componentName
}

// The page stays open and only shows the next component. Loading it again for
// each picture would take minutes.
async function savePicturesOnOnePage(
  context: BrowserContext,
  address: string,
  componentNames: string[],
) {
  const page = await context.newPage()

  // The page only follows its address once it has started.
  const firstName = componentNames.pop()

  if (firstName == null) {
    return
  }

  await page.goto(`${address}#${firstName}`)
  await savePicture(page, firstName)

  let componentName = componentNames.pop()

  while (componentName != null) {
    await page.evaluate(showComponent, componentName)
    await savePicture(page, componentName)
    componentName = componentNames.pop()
  }
}

async function listComponentNames() {
  const fileNames = await readdir(`${builtFolder}/components`)
  const texts = fileNames.filter(function isText(fileName) {
    return fileName.endsWith('.md')
  })

  return texts.map(function removeEnding(fileName) {
    return fileName.replace('.md', '')
  })
}

// Every component with a text gets a picture. The comparison and the site have
// one of their own.
export async function saveLinkPictures(site: BuiltSite) {
  const address = `${site.address}/link-picture`
  const componentNames = await listComponentNames()
  const waitingNames = [...componentNames, 'compare']
  const context = await site.browser.newContext({
    colorScheme: 'light',
    reducedMotion: 'reduce',
    viewport: { width: 1200, height: 630 },
  })

  await mkdir(`${builtFolder}/pictures`, { recursive: true })

  const sitePage = await context.newPage()

  await sitePage.goto(address)
  await savePicture(sitePage, 'site')

  const pages = Array.from({ length: PAGE_COUNT }, function openPage() {
    return savePicturesOnOnePage(context, address, waitingNames)
  })

  await Promise.all(pages)
  await context.close()
}

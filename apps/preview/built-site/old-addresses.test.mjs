import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

const SITE_FOLDER = '/base-native'
const builtSite = fileURLToPath(new URL('../dist', import.meta.url))

const contentTypes = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
}

const movedPages = [
  { oldName: 'sonner', newName: 'toast', title: 'Toast' },
  { oldName: 'bottom-sheet', newName: 'sheet', title: 'Sheet' },
  { oldName: 'drawer', newName: 'sheet', title: 'Sheet' },
]

let server
let browser

// GitHub Pages also finds /components/sheet in components/sheet.html.
function nameBuiltFile(address) {
  const path = address.replace(SITE_FOLDER, '')
  const lastPart = path.split('/').at(-1)

  if (lastPart.includes('.')) {
    return path
  }

  return `${path}.html`
}

async function sendBuiltFile(request, response) {
  const address = new URL(request.url, 'http://localhost').pathname
  const fileName = nameBuiltFile(address)
  const fileEnding = fileName.split('.').at(-1)

  try {
    const file = await readFile(`${builtSite}${fileName}`)

    response.setHeader('Content-Type', contentTypes[fileEnding] ?? '')
    response.end(file)
  } catch {
    response.writeHead(404)
    response.end()
  }
}

async function openBuiltSite() {
  server = createServer(sendBuiltFile)

  await new Promise(function waitUntilOpen(resolve) {
    server.listen(0, '127.0.0.1', resolve)
  })

  browser = await chromium.launch()
}

async function closeBuiltSite() {
  await browser.close()
  server.close()
}

function describeOldAddresses() {
  beforeAll(openBuiltSite)
  afterAll(closeBuiltSite)

  test.each(movedPages)(
    '$oldName opens the page of $newName',
    async function opensTheNewPage({ oldName, newName, title }) {
      const page = await browser.newPage()
      const pages = `http://127.0.0.1:${server.address().port}${SITE_FOLDER}/components`

      await page.goto(`${pages}/${oldName}`)
      await page.waitForURL(`${pages}/${newName}`)

      const heading = page.getByRole('heading', { level: 1, name: title })
      await heading.waitFor()

      expect(await heading.innerText()).toBe(title)
    },
    30000,
  )

  test('a sent link to the Theme page opens Design with its settings', async function keepsSettings() {
    const page = await browser.newPage()
    const site = `http://127.0.0.1:${server.address().port}${SITE_FOLDER}`
    const settings = '?brand=b4532a&corners=round'

    await page.goto(`${site}/theme${settings}`)
    await page.waitForURL(`${site}/design${settings}`)

    const chosenCorners = page.getByRole('button', {
      name: 'Round',
      pressed: true,
    })
    await chosenCorners.waitFor()

    expect(await chosenCorners.isVisible()).toBe(true)
  }, 30000)
}

describe('old addresses in the built site', describeOldAddresses)

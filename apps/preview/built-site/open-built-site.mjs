import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

import { siteUrl } from '../src/docs/docs-urls.ts'

export const builtFolder = fileURLToPath(new URL('../dist', import.meta.url))

// On GitHub Pages the site stands in a folder, such as /base-native.
const siteFolder = new URL(siteUrl).pathname

const contentTypes = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
}

// GitHub Pages also finds /components/sheet in components/sheet.html.
function nameBuiltFile(address) {
  const path = address.replace(siteFolder, '')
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
    const file = await readFile(`${builtFolder}${fileName}`)

    response.setHeader('Content-Type', contentTypes[fileEnding] ?? '')
    response.end(file)
  } catch {
    response.writeHead(404)
    response.end()
  }
}

// The site as a visitor gets it, in a browser on this computer.
export async function openBuiltSite() {
  const server = createServer(sendBuiltFile)

  await new Promise(function waitUntilOpen(resolve) {
    server.listen(0, '127.0.0.1', resolve)
  })

  const browser = await chromium.launch()

  async function close() {
    await browser.close()
    server.close()
  }

  return {
    address: `http://127.0.0.1:${server.address().port}${siteFolder}`,
    browser,
    close,
  }
}

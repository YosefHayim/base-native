import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

export const builtFolder = fileURLToPath(new URL('../dist', import.meta.url))

const contentTypes = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
}

// GitHub Pages also finds /components/sheet in components/sheet.html.
function nameBuiltFile(path) {
  if (path == '/') {
    return '/index.html'
  }

  const lastPart = path.split('/').at(-1)

  if (lastPart.includes('.')) {
    return path
  }

  return `${path}.html`
}

async function sendBuiltFile({ siteFolder, request, response }) {
  const path = new URL(request.url, 'http://localhost').pathname
  const fileName = nameBuiltFile(path)
  const fileEnding = fileName.split('.').at(-1)

  try {
    const file = await readFile(`${siteFolder}${fileName}`)

    response.setHeader('Content-Type', contentTypes[fileEnding] ?? '')
    response.end(file)
  } catch {
    const lostPage = await readFile(`${siteFolder}/404.html`).catch(
      function sendNothing() {
        return ''
      },
    )

    response.writeHead(404, { 'Content-Type': contentTypes.html })
    response.end(lostPage)
  }
}

// The site as a visitor gets it, in a browser on this computer.
export async function openBuiltSite(siteFolder = builtFolder) {
  const server = createServer(function answer(request, response) {
    return sendBuiltFile({ siteFolder, request, response })
  })

  await new Promise(function waitUntilOpen(resolve) {
    server.listen(0, '127.0.0.1', resolve)
  })

  const browser = await chromium.launch()

  async function close() {
    await browser.close()
    server.close()
  }

  return {
    address: `http://127.0.0.1:${server.address().port}`,
    browser,
    close,
  }
}

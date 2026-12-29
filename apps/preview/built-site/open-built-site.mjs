import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createSecureServer } from 'node:http2'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright'

const runFile = promisify(execFile)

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

async function sendBuiltFile({ siteFolder, isPacked, request, response }) {
  const path = new URL(request.url, 'http://localhost').pathname
  const fileName = nameBuiltFile(path)
  const fileEnding = fileName.split('.').at(-1)

  try {
    const file = await readFile(`${siteFolder}${fileName}`)

    response.setHeader('Content-Type', contentTypes[fileEnding] ?? '')

    if (isPacked && contentTypes[fileEnding] != null) {
      response.setHeader('Content-Encoding', 'gzip')
      response.end(gzipSync(file))

      return
    }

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

// The site as a visitor gets it, in a browser on this computer. The live site
// packs its files and sends them all at once, which only matters to whoever
// measures time.
export async function openBuiltSite(
  siteFolder = builtFolder,
  { isLikeLive = false } = {},
) {
  function answer(request, response) {
    return sendBuiltFile({
      siteFolder,
      isPacked: isLikeLive,
      request,
      response,
    })
  }

  const server = await createSiteServer({ isLikeLive, answer })

  await new Promise(function waitUntilOpen(resolve) {
    server.listen(0, '127.0.0.1', resolve)
  })

  const browser = await chromium.launch()

  async function close() {
    await browser.close()
    server.close()
  }

  const protocol = isLikeLive ? 'https' : 'http'

  return {
    address: `${protocol}://127.0.0.1:${server.address().port}`,
    browser,
    close,
  }
}

async function createSiteServer({ isLikeLive, answer }) {
  if (isLikeLive) {
    const { key, cert } = await createOwnCertificate()

    return createSecureServer({ key, cert, allowHTTP1: true }, answer)
  }

  return createServer(answer)
}

// Browsers send many files at once (HTTP/2) only over https. Nobody else trusts
// this certificate, and it is thrown away at once.
async function createOwnCertificate() {
  const folder = await mkdtemp(`${tmpdir()}/touchmade-`)
  const keyFile = `${folder}/key.pem`
  const certFile = `${folder}/cert.pem`

  try {
    await runFile('openssl', [
      ...['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1'],
      ...['-subj', '/CN=127.0.0.1', '-keyout', keyFile, '-out', certFile],
    ])

    return { key: await readFile(keyFile), cert: await readFile(certFile) }
  } finally {
    await rm(folder, { recursive: true })
  }
}

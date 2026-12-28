import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { keepEarlierFiles } from '../../built-site/keep-earlier-files.mjs'

const playFolder = fileURLToPath(
  new URL('../../node_modules/.keep-files-play', import.meta.url),
)
const liveFolder = join(playFolder, 'live')

let server
let liveAddress

async function sendLiveFile(request, response) {
  try {
    const file = await readFile(join(liveFolder, request.url))

    response.end(file)
  } catch {
    response.writeHead(404)
    response.end()
  }
}

function writeBuiltFile(folder, path) {
  const file = join(folder, path)

  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, path)
}

async function openLiveSite() {
  server = createServer(sendLiveFile)

  await new Promise(function waitUntilOpen(resolve) {
    server.listen(0, '127.0.0.1', resolve)
  })

  liveAddress = `http://127.0.0.1:${server.address().port}`
}

function closeLiveSite() {
  server.close()
  rmSync(playFolder, { recursive: true, force: true })
}

// Puts a build online the way a deploy does.
async function publish(scriptName) {
  const folder = join(playFolder, scriptName)

  writeBuiltFile(folder, `_expo/static/js/${scriptName}.js`)
  await keepEarlierFiles({ folder, liveAddress })
  rmSync(liveFolder, { recursive: true, force: true })
  mkdirSync(playFolder, { recursive: true })
  cpSync(folder, liveFolder, { recursive: true })

  return folder
}

describe('a deploy of the website', function describeDeploy() {
  beforeAll(openLiveSite)
  afterAll(closeLiveSite)

  test('keeps the scripts of the build before, so an open page still works', async function keepsOneBuild() {
    await publish('first')
    const second = await publish('second')

    const earlierScript = join(second, '_expo/static/js/first.js')

    expect(readFileSync(earlierScript, 'utf8')).toBe('_expo/static/js/first.js')
  })

  test('lets go of scripts that are two builds old', async function dropsOlder() {
    const third = await publish('third')

    expect(existsSync(join(third, '_expo/static/js/second.js'))).toBe(true)
    expect(existsSync(join(third, '_expo/static/js/first.js'))).toBe(false)
  })
})

import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { readFile } from 'node:fs/promises'
import {
  createServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from 'node:http'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'

import { keepEarlierFiles } from '../../build-steps/keep-earlier-files.ts'

const repositoryFolder = fileURLToPath(new URL('../../../../', import.meta.url))

// The deploy goes on when this step fails, so a wrong path would show nowhere.
test('the deploy runs a script that is there', function runsARealScript() {
  const deployWorkflow = readFileSync(
    join(repositoryFolder, '.github/workflows/pages.yml'),
    'utf8',
  )
  const scriptLine = deployWorkflow
    .split('\n')
    .find(function runsTheScript(line) {
      return line.includes('keep-earlier-files')
    })

  const [, scriptPath] = scriptLine?.split('run: node ') ?? []

  if (scriptPath == undefined) {
    throw new Error('The deploy no longer runs keep-earlier-files with Node')
  }

  const scriptFile = join(repositoryFolder, scriptPath)

  expect(existsSync(scriptFile)).toBe(true)
})

const playFolder = fileURLToPath(
  new URL('../../node_modules/.keep-files-play', import.meta.url),
)
const liveFolder = join(playFolder, 'live')

let server: Server
let liveAddress = ''

// The live site never answers for these, and with an error for the other one.
const SILENT_FILES = '/_expo/static/js/silent'
const SILENT_FILE = `${SILENT_FILES}.js`
const BROKEN_FILE = '/_expo/static/js/broken.js'

async function sendLiveFile(
  request: IncomingMessage,
  response: ServerResponse,
) {
  const { url = '' } = request

  if (url.startsWith(SILENT_FILES)) {
    return
  }

  if (url == BROKEN_FILE) {
    response.writeHead(500)
    response.end()

    return
  }

  try {
    const file = await readFile(join(liveFolder, url))

    response.end(file)
  } catch {
    response.writeHead(404)
    response.end()
  }
}

function writeBuiltFile(folder: string, path: string) {
  const file = join(folder, path)

  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, path)
}

async function openLiveSite() {
  server = createServer(sendLiveFile)

  await new Promise<void>(function waitUntilOpen(resolve) {
    server.listen(0, '127.0.0.1', resolve)
  })

  const serverAddress = server.address()

  if (serverAddress == null || typeof serverAddress == 'string') {
    throw new Error('The live site has no port.')
  }

  liveAddress = `http://127.0.0.1:${serverAddress.port}`
}

function closeLiveSite() {
  server.closeAllConnections()
  server.close()
  rmSync(playFolder, { recursive: true, force: true })
}

// Puts a build online the way a deploy does.
async function publish(scriptName: string) {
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

  test('keeps all other files when one is silent and one is broken', async function keepsTheOthers() {
    const readableFiles = Array.from({ length: 45 }, function name(_, number) {
      return `_expo/static/js/page-${number}.js`
    })
    const listedFiles = [
      SILENT_FILE.slice(1),
      BROKEN_FILE.slice(1),
      ...readableFiles,
    ]

    for (const path of readableFiles) {
      writeBuiltFile(liveFolder, path)
    }

    writeFileSync(
      join(liveFolder, 'built-files.json'),
      JSON.stringify(listedFiles),
    )

    const folder = join(playFolder, 'fourth')
    const report = vi.spyOn(console, 'info')

    writeBuiltFile(folder, '_expo/static/js/fourth.js')
    await keepEarlierFiles({ folder, liveAddress, longestWait: 300 })

    const lostFiles = readableFiles.filter(function isLost(path) {
      return existsSync(join(folder, path)) == false
    })

    expect(lostFiles).toEqual([])
    expect(report).toHaveBeenCalledWith('Kept 45 of 47 files of the live site.')
  })

  test('gives up on a silent live site before the deploy runs out of time', async function givesUp() {
    const silentFiles = Array.from({ length: 200 }, function name(_, number) {
      return `${SILENT_FILES.slice(1)}-${number}.js`
    })

    writeFileSync(
      join(liveFolder, 'built-files.json'),
      JSON.stringify(silentFiles),
    )

    const folder = join(playFolder, 'silent')
    const report = vi.spyOn(console, 'info')

    writeBuiltFile(folder, '_expo/static/js/own.js')
    await keepEarlierFiles({ folder, liveAddress, longestTime: 300 })

    expect(report).toHaveBeenCalledWith('Kept 0 of 200 files of the live site.')
  })

  test('leaves its own list for the next deploy when the live site is silent', async function leavesList() {
    const folder = join(playFolder, 'fifth')

    writeBuiltFile(folder, '_expo/static/js/fifth.js')

    const closedAddress = 'http://127.0.0.1:1'
    const attempt = keepEarlierFiles({ folder, liveAddress: closedAddress })

    await expect(attempt).rejects.toThrow()
    expect(existsSync(join(folder, 'built-files.json'))).toBe(true)
  })
})

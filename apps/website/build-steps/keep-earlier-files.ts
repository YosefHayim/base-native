import { Buffer } from 'node:buffer'
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

// A page that was opened before a deploy still asks for the files of its own
// build. So each build also carries the files of the one that is online.
const FILE_LIST = 'built-files.json'
// All at once would be too much for the live site, one by one takes minutes.
const FILES_AT_ONCE = 20
const LONGEST_WAIT_FOR_A_FILE = 10_000
// The deploy has fifteen minutes for everything, and the build needs most.
const LONGEST_TIME_FOR_ALL_FILES = 4 * 60_000
const FOLDERS_WITH_NAMES_PER_BUILD = ['_expo', 'assets']

interface TimeLimits {
  longestWait: number
  endOfTime: AbortSignal
}

async function listBuiltFiles(folder: string) {
  const builtFiles: string[] = []

  for (const name of FOLDERS_WITH_NAMES_PER_BUILD) {
    const entries = await readdir(join(folder, name), {
      recursive: true,
      withFileTypes: true,
    }).catch(function acceptMissingFolder(error) {
      if (error.code == 'ENOENT') {
        return []
      }

      throw error
    })

    for (const entry of entries) {
      if (entry.isFile()) {
        builtFiles.push(relative(folder, join(entry.parentPath, entry.name)))
      }
    }
  }

  return builtFiles
}

// Nothing is there for the first build, or for a file that is already gone.
async function fetchLiveFile(
  address: string | URL,
  { longestWait, endOfTime }: TimeLimits,
) {
  const endOfWait = AbortSignal.timeout(longestWait)
  const response = await fetch(address, {
    signal: AbortSignal.any([endOfWait, endOfTime]),
  })

  if (response.status == 404) {
    return null
  }

  if (response.ok == false) {
    throw new Error(`${address} answered ${response.status}`)
  }

  return Buffer.from(await response.arrayBuffer())
}

export async function keepEarlierFiles({
  folder,
  liveAddress,
  longestWait = LONGEST_WAIT_FOR_A_FILE,
  longestTime = LONGEST_TIME_FOR_ALL_FILES,
}: {
  folder: string
  liveAddress: string
  longestWait?: number
  longestTime?: number
}) {
  const limits = { longestWait, endOfTime: AbortSignal.timeout(longestTime) }
  const ownFiles = await listBuiltFiles(folder)

  // The next build needs this list, also when the live site doesn't answer now.
  await writeFile(join(folder, FILE_LIST), JSON.stringify(ownFiles))

  const liveList = await fetchLiveFile(`${liveAddress}/${FILE_LIST}`, limits)

  if (liveList == null) {
    console.info('The live site has no list of its files, so none are kept.')

    return
  }

  const liveFiles: string[] = JSON.parse(liveList.toString())
  const earlierFiles = liveFiles.filter(function isGone(path) {
    return ownFiles.includes(path) == false
  })

  async function keepFile(path: string) {
    const address = new URL(path, `${liveAddress}/`)
    const earlierFile = await fetchLiveFile(address, limits)

    if (earlierFile == null) {
      throw new Error(`${address} is gone`)
    }

    await mkdir(dirname(join(folder, path)), { recursive: true })
    await writeFile(join(folder, path), earlierFile)
  }

  const attempts = []

  for (const group of splitIntoGroups(earlierFiles)) {
    const groupAttempts = await Promise.allSettled(group.map(keepFile))

    attempts.push(...groupAttempts)
  }

  const failedAttempts = attempts.filter(function hasFailed(attempt) {
    return attempt.status == 'rejected'
  })

  for (const { reason } of failedAttempts) {
    console.warn(`Not kept: ${reason.message}`)
  }

  const keptCount = attempts.length - failedAttempts.length

  console.info(
    `Kept ${keptCount} of ${earlierFiles.length} files of the live site.`,
  )
}

function splitIntoGroups(paths: string[]) {
  const groupCount = Math.ceil(paths.length / FILES_AT_ONCE)

  return Array.from({ length: groupCount }, function pickGroup(_, position) {
    const start = position * FILES_AT_ONCE

    return paths.slice(start, start + FILES_AT_ONCE)
  })
}

if (process.argv[1] == fileURLToPath(import.meta.url)) {
  await keepEarlierFiles({
    folder: fileURLToPath(new URL('../dist', import.meta.url)),
    liveAddress: 'https://touchmade.dev',
  })
}

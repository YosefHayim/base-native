import { Buffer } from 'node:buffer'
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

// A page that was opened before a deploy still asks for the files of its own
// build. So each build also carries the files of the one that is online.
const FILE_LIST = 'built-files.json'
const FOLDERS_WITH_NAMES_PER_BUILD = ['_expo', 'assets']

async function listBuiltFiles(folder) {
  const builtFiles = []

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
async function fetchLiveFile(address) {
  const response = await fetch(address)

  if (response.status == 404) {
    return null
  }

  if (response.ok == false) {
    throw new Error(`${address} answered ${response.status}`)
  }

  return Buffer.from(await response.arrayBuffer())
}

export async function keepEarlierFiles({ folder, liveAddress }) {
  const ownFiles = await listBuiltFiles(folder)
  const liveList = await fetchLiveFile(`${liveAddress}/${FILE_LIST}`)

  await writeFile(join(folder, FILE_LIST), JSON.stringify(ownFiles))

  if (liveList == null) {
    return
  }

  const earlierFiles = JSON.parse(liveList).filter(function isGone(path) {
    return ownFiles.includes(path) == false
  })

  for (const path of earlierFiles) {
    const address = new URL(path, `${liveAddress}/`)
    const earlierFile = await fetchLiveFile(address)

    if (earlierFile == null) {
      continue
    }

    await mkdir(dirname(join(folder, path)), { recursive: true })
    await writeFile(join(folder, path), earlierFile)
  }
}

if (process.argv[1] == fileURLToPath(import.meta.url)) {
  await keepEarlierFiles({
    folder: fileURLToPath(new URL('../dist', import.meta.url)),
    liveAddress: 'https://touchmade.dev',
  })
}

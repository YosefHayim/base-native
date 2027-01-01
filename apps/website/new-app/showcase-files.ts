import { readdirSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const websiteFolder = fileURLToPath(new URL('../src', import.meta.url))

const FILE_ENDING = '-showcase.tsx'

// One example of every component, as { folder, name }: buttons, split-button.
export function listShowcases() {
  const examplePaths = readdirSync(`${websiteFolder}/examples`, {
    encoding: 'utf8',
    recursive: true,
  })

  return examplePaths
    .filter(function isShowcase(path) {
      return path.endsWith(FILE_ENDING)
    })
    .map(function describeShowcase(path) {
      return { folder: dirname(path), name: basename(path, FILE_ENDING) }
    })
}

export function listShowcaseFolders() {
  const folders = listShowcases().map(function readFolder({ folder }) {
    return folder
  })

  return [...new Set(folders)].toSorted()
}

// Where an app begins and ends on the disk.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, sep } from 'node:path'

export function listFoldersUpwards(folder) {
  const folderAbove = dirname(folder)

  if (folderAbove == folder) {
    return [folder]
  }

  return [folder, ...listFoldersUpwards(folderAbove)]
}

// The nearest folder with a package.json. A stray one in the home folder of a
// person doesn't make everything they own one app.
export function findAppRoot(folder) {
  const appRoot = listFoldersUpwards(folder).find(function hasPackage(above) {
    return above != homedir() && existsSync(join(above, 'package.json'))
  })

  return appRoot ?? folder
}

export function isInside(folder, path) {
  return path == folder || path.startsWith(`${folder}${sep}`)
}

// Null when it is no plain JSON, such as a tsconfig.json with comments.
export function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

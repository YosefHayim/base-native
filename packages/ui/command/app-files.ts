// Where an app begins and ends on the disk.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, sep } from 'node:path'

export interface PackageList {
  expo?: unknown
  [packageName: string]: unknown
}

// The fields that the command reads from a JSON file of an app. A person wrote
// that file, so a field is checked before it is used.
interface JsonFields {
  dependencies?: PackageList
  devDependencies?: PackageList
  version?: unknown
  componentsFolder?: unknown
}

export function listFoldersUpwards(folder: string): string[] {
  const folderAbove = dirname(folder)

  if (folderAbove == folder) {
    return [folder]
  }

  return [folder, ...listFoldersUpwards(folderAbove)]
}

// The nearest folder with a package.json. A stray one in the home folder of a
// person doesn't make everything they own one app.
export function findAppRoot(folder: string) {
  const appRoot = listFoldersUpwards(folder).find(function hasPackage(above) {
    return above != homedir() && existsSync(join(above, 'package.json'))
  })

  return appRoot ?? folder
}

export function isInside(folder: string, path: string) {
  return path == folder || path.startsWith(`${folder}${sep}`)
}

// Null when it is no plain JSON, such as a tsconfig.json with comments.
export function readJson(file: string) {
  try {
    const fields: JsonFields | null = JSON.parse(readFileSync(file, 'utf8'))

    return fields
  } catch {
    return null
  }
}

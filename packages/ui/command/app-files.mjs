// Where an app begins and ends on the disk.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, sep } from 'node:path'

/**
 * @typedef {{ expo?: unknown, [packageName: string]: unknown }} PackageList
 */

/**
 * The fields that the command reads from a JSON file of an app. A person wrote
 * that file, so a field is checked before it is used.
 *
 * @typedef {object} JsonFields
 * @property {PackageList} [dependencies]
 * @property {PackageList} [devDependencies]
 * @property {unknown} [version]
 * @property {unknown} [componentsFolder]
 */

/**
 * @param {string} folder
 * @returns {string[]}
 */
export function listFoldersUpwards(folder) {
  const folderAbove = dirname(folder)

  if (folderAbove == folder) {
    return [folder]
  }

  return [folder, ...listFoldersUpwards(folderAbove)]
}

// The nearest folder with a package.json. A stray one in the home folder of a
// person doesn't make everything they own one app.
/** @param {string} folder */
export function findAppRoot(folder) {
  const appRoot = listFoldersUpwards(folder).find(function hasPackage(above) {
    return above != homedir() && existsSync(join(above, 'package.json'))
  })

  return appRoot ?? folder
}

/**
 * @param {string} folder
 * @param {string} path
 */
export function isInside(folder, path) {
  return path == folder || path.startsWith(`${folder}${sep}`)
}

// Null when it is no plain JSON, such as a tsconfig.json with comments.
/** @param {string} file */
export function readJson(file) {
  try {
    /** @type {JsonFields | null} */
    const fields = JSON.parse(readFileSync(file, 'utf8'))

    return fields
  } catch {
    return null
  }
}

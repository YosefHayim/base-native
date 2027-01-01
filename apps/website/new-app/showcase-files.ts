import { existsSync } from 'node:fs'

import {
  componentFolders,
  websiteFolder,
} from '../build-steps/component-folders.ts'

// One example of every component. "folder" is its group, such as buttons, and
// "path" is its file without the ending.
export function listShowcases() {
  return componentFolders
    .map(function describeShowcase({ group, name, folder }) {
      return { folder: group, name, path: `${folder}/showcase` }
    })
    .filter(function isThere({ path }) {
      return existsSync(`${websiteFolder}/${path}.tsx`)
    })
}

export function listShowcaseFolders() {
  const folders = listShowcases().map(function readFolder({ folder }) {
    return folder
  })

  return [...new Set(folders)].toSorted()
}

import { existsSync } from 'node:fs'

import {
  componentFolders,
  websiteFolder,
} from '../build-steps/component-folders.ts'

// The main example of each component that has one, to try them all in a new app.
// "path" is its file without the ending.
export function listShowcases() {
  return componentFolders
    .map(function describeShowcase({ group, name, folder }) {
      return { group, name, path: `${folder}/showcase` }
    })
    .filter(function hasShowcaseFile({ path }) {
      return existsSync(`${websiteFolder}/${path}.tsx`)
    })
}

export function listShowcaseGroups() {
  const groups = listShowcases().map(function readGroup({ group }) {
    return group
  })

  return [...new Set(groups)].toSorted()
}

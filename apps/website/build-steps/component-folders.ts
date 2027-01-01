import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const websiteFolder = fileURLToPath(new URL('../src', import.meta.url))

function listFolderNames(folder: string) {
  const entries = readdirSync(folder, { withFileTypes: true })

  return entries
    .filter(function isFolder(entry) {
      return entry.isDirectory()
    })
    .map(function readName(entry) {
      return entry.name
    })
}

// Everything that the page of a component shows lies in one folder, such as
// "components/buttons/button" for the button.
function listComponentFolders() {
  const groups = listFolderNames(`${websiteFolder}/components`)

  return groups.flatMap(function listGroup(group) {
    const names = listFolderNames(`${websiteFolder}/components/${group}`)

    return names.map(function describeComponent(name) {
      return { group, name, folder: `components/${group}/${name}` }
    })
  })
}

export const componentFolders = listComponentFolders()

const folderNames = componentFolders.map(function readName({ name }) {
  return name
})

const doubledName = folderNames.find(function isDoubled(name, place) {
  return folderNames.indexOf(name) != place
})

// Nobody could tell which of the two belongs to the page.
if (doubledName != null) {
  throw new Error(`src/components has more than one folder ${doubledName}.`)
}

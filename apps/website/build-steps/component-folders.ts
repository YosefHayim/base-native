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

// With a button in two groups, nobody could tell which one belongs to the page.
for (const { name } of componentFolders) {
  const foldersWithThisName = componentFolders.filter(
    function hasThisName(component) {
      return component.name == name
    },
  )

  if (foldersWithThisName.length > 1) {
    throw new Error(`src/components has more than one folder ${name}.`)
  }
}

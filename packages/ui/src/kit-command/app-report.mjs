import { existsSync } from 'node:fs'

import { findAppRoot } from '../app-files.mjs'
import { listDestinations, planComponentCopies } from '../component-copies.mjs'
import { readPackagesOfApp } from './app-packages.mjs'
import { readComponentList } from './component-list.mjs'
import { findSettingsFile } from './components-place.mjs'

const PACKAGES_THAT_MATTER = [
  'touchmade',
  'expo',
  'react',
  'react-native',
  'react-native-svg',
]

const FACT_NAME_WIDTH = 18

// What this app has of Touchmade. Every version is null when the app doesn't
// name that package.
export function reportOnApp({ folder, place, sourceDirectory, kitVersion }) {
  const appRoot = findAppRoot(folder)
  const packages = readPackagesOfApp(appRoot)

  const componentNames = readComponentList()
    .map(function readName({ name }) {
      return name
    })
    .filter(function isInApp(name) {
      const [destination] = listDestinations({
        names: [name],
        sourceDirectory,
        destinationDirectory: place,
      })

      return existsSync(destination)
    })

  const copies = planComponentCopies({
    names: componentNames,
    sourceDirectory,
    destinationDirectory: place,
  })
  const changedFiles = copies
    .filter(function isChanged({ copyState }) {
      return copyState == 'changed'
    })
    .map(function readPath({ path }) {
      return path
    })

  const versions = PACKAGES_THAT_MATTER.map(function readVersion(name) {
    return [name, packages?.[name] ?? null]
  })

  return {
    touchmade: kitVersion,
    app: appRoot,
    settingsFile: findSettingsFile(folder),
    componentsFolder: place,
    packages: Object.fromEntries(versions),
    components: componentNames,
    changedFiles,
  }
}

export function printReport(report) {
  const facts = [
    ['This command', report.touchmade],
    ['App', report.app],
    ['Components', report.componentsFolder],
    ['Settings', report.settingsFile ?? 'no touchmade.json'],
  ]

  for (const [name, version] of Object.entries(report.packages)) {
    facts.push([name, version ?? 'not in your package.json'])
  }

  for (const [name, fact] of facts) {
    console.log(`${name.padEnd(FACT_NAME_WIDTH)}${fact}`)
  }

  if (report.components.length == 0) {
    console.log('\nNo components yet. Add one: npx touchmade add button')
    return
  }

  console.log(`\nYour components (${report.components.length}):`)
  console.log(report.components.join(', '))

  if (report.changedFiles.length > 0) {
    console.log(
      `\nDifferent from this version (${report.changedFiles.length}):`,
    )
    console.log(report.changedFiles.join('\n'))
    console.log('\nTo see the lines: npx touchmade add <name> --diff')
  }
}

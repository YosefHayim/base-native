import { existsSync } from 'node:fs'

import { findAppRoot } from './app-files.ts'
import { readPackagesOfApp } from './app-packages.ts'
import { listDestinations, planComponentCopies } from './component-copies.ts'
import { readComponentList } from './component-list.ts'
import { findSettingsFile } from './components-place.ts'

const PACKAGES_THAT_MATTER = [
  'touchmade',
  'expo',
  'react',
  'react-native',
  'react-native-svg',
]

const FACT_NAME_WIDTH = 18

interface AppReport {
  touchmade: string
  app: string
  settingsFile: string | null
  componentsFolder: string
  packages: { [packageName: string]: unknown }
  components: string[]
  changedFiles: string[]
}

interface AppToReport {
  folder: string
  place: string
  sourceDirectory: string
  kitVersion: string
}

// What this app has of Touchmade. Every version is null when the app doesn't
// name that package.
export function reportOnApp({
  folder,
  place,
  sourceDirectory,
  kitVersion,
}: AppToReport): AppReport {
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

      return destination != null && existsSync(destination)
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

  const versions: { [packageName: string]: unknown } = {}

  for (const name of PACKAGES_THAT_MATTER) {
    versions[name] = packages?.[name] ?? null
  }

  return {
    touchmade: kitVersion,
    app: appRoot,
    settingsFile: findSettingsFile(folder),
    componentsFolder: place,
    packages: versions,
    components: componentNames,
    changedFiles,
  }
}

export function printReport(report: AppReport) {
  const facts: [string, unknown][] = [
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

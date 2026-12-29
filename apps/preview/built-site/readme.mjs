import { readFileSync } from 'node:fs'
import { extname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { pickComponentFile } from '../../../packages/ui/src/component-files.mjs'
import {
  settingsOfEmptyCode,
  writeKitCode,
} from '../../../packages/ui/src/kit-command/kit-code.mjs'
import { componentGroups } from '../src/docs/catalogue/component-groups.ts'
import { ADD_COMMAND } from './component-facts.mjs'

const WEBSITE = 'https://touchmade.dev'

const kitFolder = fileURLToPath(
  new URL('../../../packages/ui/src', import.meta.url),
)

// The README of the repository is a link to this one, and npm shows it too.
export const readmeFile = fileURLToPath(
  new URL('../../../packages/ui/README.md', import.meta.url),
)

const exampleKit = writeKitCode({
  settings: { ...settingsOfEmptyCode, brand: '#b4532a', corners: 'round' },
  picks: [
    'button',
    'card',
    'welcome-screen',
    'dashboard-screen',
    'settings-screen',
  ],
})

function readText(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8')
}

function readJson(path) {
  return JSON.parse(readText(path))
}

function writeGroupRow({ title, components, line }) {
  return `| ${title} | ${components.length} | ${line} |`
}

// The page of the ratings, for example, shows two components.
function writeNamesOfPage({ href }) {
  const page = href.replace('/components/', '')
  const { installCommand } = readJson(`../src/copy/${page}.json`)
  const commands = installCommand.split('\n')

  return commands.map(function writeLink(command) {
    const name = command.replace(ADD_COMMAND, '')

    return `[${name}](${WEBSITE}${href})`
  })
}

function writeNamesOfGroup({ title, components }) {
  const links = components.flatMap(writeNamesOfPage)

  return `**${title}** ${links.join(', ')}`
}

// Written as in an import, such as "button".
function writeImportName(componentName) {
  const file = pickComponentFile(componentName, kitFolder)

  return relative(kitFolder, file).replace(extname(file), '')
}

// "~0.88.2 || ~0.89.0" becomes "0.88 or 0.89".
function writeVersions(versionRange) {
  const versions = versionRange.split('||').map(function readVersion(version) {
    const [major, minor] = version.trim().replace('~', '').split('.')

    return `${major}.${minor}`
  })

  return versions.join(' or ')
}

function writeDate(date) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function writeLibraryRow({ name, website, components, countedIn }) {
  const place = countedIn.replace('https://', '')

  return `| [${name}](${website}) | ${components} | [${place}](${countedIn}) |`
}

export function writeReadme() {
  const kit = readJson('../../../packages/ui/package.json')
  const comparison = readJson('../src/docs/catalogue/other-libraries.json')
  const illustrations = readJson('../src/copy/illustrations.json')
  const facts = readJson('../src/docs/catalogue/component-facts.json')

  const screenGroup = componentGroups.find(function holdsScreens({ id }) {
    return id == 'screens'
  })
  const componentCount = componentGroups.flatMap(function listPages(group) {
    return group.components
  }).length

  const standaloneComponents = Object.values(facts.byInstallCommand).filter(
    function needsNothing({ needsSvg }) {
      return needsSvg == false
    },
  )
  const touchmade = {
    name: 'Touchmade',
    website: WEBSITE,
    components: componentCount,
    countedIn: `${WEBSITE}/components`,
  }

  const words = {
    components: componentCount,
    screens: screenGroup.components.length,
    illustrations: Object.keys(illustrations.scenes).length,
    standalone: standaloneComponents.length,
    groupRows: componentGroups.map(writeGroupRow).join('\n'),
    names: componentGroups.map(writeNamesOfGroup).join('\n\n'),
    react: writeVersions(kit.peerDependencies.react),
    reactNative: writeVersions(kit.peerDependencies['react-native']),
    buttonFile: writeImportName('button'),
    designFile: writeImportName('design'),
    designProviderFile: writeImportName('design-provider'),
    exampleKit,
    countedOn: writeDate(comparison.countedOn),
    otherLibraries: comparison.libraries.length,
    libraryRows: [touchmade, ...comparison.libraries]
      .map(writeLibraryRow)
      .join('\n'),
  }

  let readme = readText('./readme-text.md')

  for (const [name, word] of Object.entries(words)) {
    readme = readme.replaceAll(`{${name}}`, String(word))
  }

  return readme
}

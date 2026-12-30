import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import {
  settingsOfEmptyCode,
  writeKitCode,
} from '../../../packages/ui/src/kit-command/kit-code.mjs'
import { componentGroups } from '../src/docs/catalogue/component-groups.ts'
import { ADD_COMMAND } from './component-facts.mjs'

const WEBSITE = 'https://touchmade.dev'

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

const PICTURES =
  'https://github.com/touchmade/touchmade/raw/main/.github/readme'

// GitHub picks the drawing for the width and the theme of its reader. npm
// shows the last one, the wide light drawing.
function writePicture(name, description) {
  return `<p><a href="${WEBSITE}">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="${PICTURES}/${name}-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="${PICTURES}/${name}-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="${PICTURES}/${name}-wide-dark.svg">
    <img alt="${description}" width="100%" src="${PICTURES}/${name}-wide-light.svg">
  </picture>
</a></p>`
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
    heroPicture: writePicture(
      'hero',
      'React Native components made to be touched: the dot of the Touchmade mark presses a button, slides to pay, tears a ticket and changes the brand color',
    ),
    oneFilePicture: writePicture(
      'one-file',
      'The command npx touchmade add button brings one file, button.tsx, and the button works in your app',
    ),
    oneDesignPicture: writePicture(
      'one-design',
      'Switches, a progress bar and a button change together when the brand color changes',
    ),
    components: componentCount,
    screens: screenGroup.components.length,
    illustrations: Object.keys(illustrations.scenes).length,
    standalone: standaloneComponents.length,
    groupRows: componentGroups.map(writeGroupRow).join('\n'),
    names: componentGroups.map(writeNamesOfGroup).join('\n\n'),
    react: writeVersions(kit.peerDependencies.react),
    reactNative: writeVersions(kit.peerDependencies['react-native']),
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

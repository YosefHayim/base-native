import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import {
  settingsOfEmptyCode,
  writeKitCode,
} from '../../../packages/ui/command/kit-code.ts'
import type kitPackage from '../../../packages/ui/package.json'
import type illustrationWords from '../src/copy/illustrations.json'
import {
  type ComponentGroup,
  componentGroups,
} from '../src/docs/catalogue/component-groups.ts'
import { comparison } from './comparison.ts'
import { ADD_COMMAND } from './component-facts.ts'
import type { ComponentPageWords } from './component-list.ts'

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

function readText(path: string) {
  return readFileSync(new URL(path, import.meta.url), 'utf8')
}

function readJson(path: string) {
  return JSON.parse(readText(path))
}

const PICTURES =
  'https://github.com/touchmade/touchmade/raw/main/.github/readme'

interface LinkedPicture {
  name: string
  description: string
  // The page that a press opens.
  address: string
}

// GitHub picks the drawing for the width of its reader. npm shows the wide one.
function writePicture({ name, description, address }: LinkedPicture) {
  return `<p><a href="${address}">
  <picture>
    <source media="(max-width: 600px)" srcset="${PICTURES}/${name}-phone.svg">
    <img alt="${description}" width="100%" src="${PICTURES}/${name}-wide.svg">
  </picture>
</a></p>`
}

// What the table of the README says each group covers.
const COVERAGE_OF_GROUPS: Record<string, string> = {
  screens: 'Sign-up, onboarding, messaging, checkout and account screens',
  actions: 'Primary actions, toggles and floating menus',
  forms: 'Text entry, selection, dates and times',
  navigation: 'Tabs, menus, links and multi-step progress',
  overlays: 'Dialogs, sheets, menus and tooltips',
  feedback: 'Confirmations, alerts, progress and loading states',
  play: 'Rewards, tickets, timers and gift cards',
  motion: 'Animated text, numbers and cards',
  data: 'Lists, figures and charts',
  layout: 'Cards, headers, carousels and dividers',
  chat: 'Messages, composers and AI replies',
  'icons-and-media': 'Icons, flags, images and video',
}

function writeGroupRow({ id, title, components }: ComponentGroup) {
  return `| ${title} | ${components.length} | ${COVERAGE_OF_GROUPS[id]} |`
}

// The page of the ratings, for example, shows two components.
function writeNamesOfPage({ href }: { href: string }) {
  const page = href.replace('/components/', '')
  const { installCommand }: ComponentPageWords = readJson(
    `../src/copy/${page}.json`,
  )
  const commands = installCommand.split('\n')

  return commands.map(function writeLink(command) {
    const name = command.replace(ADD_COMMAND, '')

    return `[${name}](${WEBSITE}${href})`
  })
}

function writeNamesOfGroup({ title, components }: ComponentGroup) {
  const links = components.flatMap(writeNamesOfPage)

  return `**${title}** ${links.join(', ')}`
}

const versionList = new Intl.ListFormat('en-GB', { type: 'disjunction' })

// "~0.86.0 || ~0.88.2 || ~0.89.0" becomes "0.86, 0.88 or 0.89".
function writeVersions(versionRange: string) {
  const versions = versionRange.split('||').map(function readVersion(version) {
    const [major, minor] = version.trim().replace('~', '').split('.')

    return `${major}.${minor}`
  })

  return versionList.format(versions)
}

// What the picture of the stacks shows, for whoever can't see it.
function writeStacks() {
  const stacks = comparison.stacks.map(function writeStack(library) {
    return `${library.name} ${library.packages}`
  })

  return `Packages that each library added to a new Expo app in ${comparison.numbers.countedIn}: ${stacks.join(', ')}`
}

export function writeReadme() {
  const kit: typeof kitPackage = readJson('../../../packages/ui/package.json')
  const illustrations: typeof illustrationWords = readJson(
    '../src/copy/illustrations.json',
  )

  const componentCount = componentGroups.flatMap(function listPages(group) {
    return group.components
  }).length

  const { numbers } = comparison

  const words = {
    heroPicture: writePicture({
      name: 'hero',
      description:
        'Touchmade, the component library for premium mobile apps, for React Native and Expo',
      address: WEBSITE,
    }),
    oneDesignPicture: writePicture({
      name: 'one-design',
      description:
        'A form, the preferences and a calendar take each new brand color together',
      address: WEBSITE,
    }),
    components: componentCount,
    illustrations: Object.keys(illustrations.scenes).length,
    groupRows: componentGroups.map(writeGroupRow).join('\n'),
    names: componentGroups.map(writeNamesOfGroup).join('\n\n'),
    react: writeVersions(kit.peerDependencies.react),
    reactNative: writeVersions(kit.peerDependencies['react-native']),
    exampleKit,
    comparePicture: writePicture({
      name: 'compare',
      description: writeStacks(),
      address: `${WEBSITE}/compare`,
    }),
    parts: numbers.components,
    screens: numbers.screens,
    packages: numbers.packages,
    countedIn: numbers.countedIn,
    expoVersions: numbers.expoVersions,
    otherLibraries: numbers.otherLibraries,
  }

  let readme = readText('./readme-text.md')

  for (const [name, word] of Object.entries(words)) {
    readme = readme.replaceAll(`{${name}}`, String(word))
  }

  return readme
}

import { writeFileSync } from 'node:fs'

const otherLibrariesFile = new URL(
  '../src/docs/catalogue/other-libraries.json',
  import.meta.url,
)

interface Library {
  name: string
  website: string
  countedIn: string
  // The marks around an address, for a library that is counted on a web page.
  before?: string
  after?: string
  startsWith: string[]
  endsWith?: string
  countsFolders?: boolean
}

// The part of GitHub's list of files that is read here.
interface RepositoryFile {
  path: string
}

// One page in the documentation counts as one component. In two of them every
// component has a folder of pages, so there the folder counts.
const libraries: Library[] = [
  {
    name: 'ExpoKit',
    website: 'https://expokit.in',
    countedIn: 'https://expokit.in/sitemap.xml',
    before: '<loc>',
    after: '</loc>',
    startsWith: [
      'https://expokit.in/docs/components/',
      'https://expokit.in/docs/blocks/',
      'https://expokit.in/docs/charts/',
    ],
  },
  {
    name: 'Reacticx',
    website: 'https://www.reacticx.com',
    countedIn: 'https://github.com/rit3zh/reacticx',
    startsWith: ['website/content/components/', 'website/content/primitives/'],
    endsWith: '.mdx',
  },
  {
    name: 'HeroUI Native, with Pro',
    website: 'https://heroui.com',
    countedIn: 'https://heroui.com/en/docs/native/components',
    before: 'href="',
    after: '"',
    startsWith: [
      '/en/docs/native/components/',
      'https://heroui.pro/docs/native/components/',
    ],
  },
  {
    name: 'React Native UI Lib',
    website: 'https://wix.github.io/react-native-ui-lib',
    countedIn: 'https://wix.github.io/react-native-ui-lib/sitemap.xml',
    before: '<loc>',
    after: '</loc>',
    startsWith: ['https://wix.github.io/react-native-ui-lib/docs/components/'],
  },
  {
    name: 'BNA UI',
    website: 'https://ui.ahmedbna.com',
    countedIn: 'https://ui.ahmedbna.com/sitemap.xml',
    before: '<loc>',
    after: '</loc>',
    startsWith: [
      'https://ui.ahmedbna.com/docs/components/',
      'https://ui.ahmedbna.com/docs/charts/',
    ],
  },
  {
    name: 'React Native Paper',
    website: 'https://reactnativepaper.com',
    countedIn: 'https://callstack.github.io/react-native-paper/sitemap.xml',
    before: '<loc>',
    after: '</loc>',
    startsWith: [
      'https://callstack.github.io/react-native-paper/docs/components/',
    ],
  },
  {
    name: 'beUI for React Native',
    website: 'https://beui.dev',
    countedIn: 'https://beui.dev/sitemap.xml',
    before: '<loc>',
    after: '</loc>',
    startsWith: ['https://beui.dev/react-native/'],
  },
  {
    name: 'React Native Elements',
    website: 'https://reactnativeelements.com',
    countedIn: 'https://reactnativeelements.com/sitemap.xml',
    before: '<loc>',
    after: '</loc>',
    startsWith: ['https://reactnativeelements.com/docs/components/'],
  },
  {
    name: 'Ant Design Mobile RN',
    website: 'https://rn.mobile.ant.design',
    countedIn: 'https://github.com/ant-design/ant-design-mobile-rn',
    startsWith: ['components/'],
    endsWith: '/index.en-US.md',
  },
  {
    name: 'Tamagui',
    website: 'https://tamagui.dev',
    countedIn: 'https://github.com/tamagui/tamagui',
    startsWith: ['code/tamagui.dev/data/docs/components/'],
    endsWith: '.mdx',
    countsFolders: true,
  },
  {
    name: 'gluestack-ui',
    website: 'https://gluestack.io',
    countedIn: 'https://github.com/gluestack/gluestack-ui',
    startsWith: ['src/components/ui/'],
    endsWith: '/docs/index.mdx',
    countsFolders: true,
  },
  {
    name: 'React Native Reusables',
    website: 'https://reactnativereusables.com',
    countedIn: 'https://github.com/founded-labs/react-native-reusables',
    startsWith: [
      'apps/docs/content/docs/components/',
      'apps/docs/content/docs/blocks/',
    ],
    endsWith: '.mdx',
  },
]

async function fetchFrom(address: string) {
  const response = await fetch(address)

  if (response.ok == false) {
    throw new Error(`${address} answered ${response.status}`)
  }

  return response
}

async function listFilesOfRepository(repositoryAddress: string) {
  const repository = repositoryAddress.replace('https://github.com/', '')
  const response = await fetchFrom(
    `https://api.github.com/repos/${repository}/git/trees/HEAD?recursive=1`,
  )
  const { tree, truncated } = await response.json()

  if (truncated) {
    throw new Error(`GitHub left out files of ${repository}`)
  }

  return tree.map(function readPath({ path }: RepositoryFile) {
    return path
  })
}

async function listAddressesInPage({ countedIn, before, after }: Library) {
  if (before == null || after == null) {
    throw new Error(`Nothing says how to find the addresses in ${countedIn}`)
  }

  const response = await fetchFrom(countedIn)
  const page = await response.text()
  const partsWithAnAddress = page.split(before).slice(1)

  return partsWithAnAddress.map(function readAddress(part) {
    const [address = ''] = part.split(after)

    return address
  })
}

function listEveryAddress(library: Library): Promise<string[]> {
  if (library.countedIn.startsWith('https://github.com/')) {
    return listFilesOfRepository(library.countedIn)
  }

  return listAddressesInPage(library)
}

async function countComponents(library: Library) {
  const { startsWith, endsWith = '', countsFolders = false } = library
  const addresses = await listEveryAddress(library)

  const componentPages = addresses.filter(function isComponentPage(address) {
    const section = startsWith.find(function holdsAddress(start) {
      return address.startsWith(start)
    })
    const isList = address == section || address == `${section}index.mdx`

    return section != null && isList == false && address.endsWith(endsWith)
  })

  if (countsFolders) {
    const folders = componentPages.map(function readFolder(address) {
      return address.slice(0, address.lastIndexOf('/'))
    })

    return new Set(folders).size
  }

  return new Set(componentPages).size
}

const counted = []

for (const library of libraries) {
  const components = await countComponents(library)

  // Then the page has moved, and the library didn't lose its components.
  if (components == 0) {
    throw new Error(`Found no component of ${library.name}`)
  }

  counted.push({
    name: library.name,
    website: library.website,
    components,
    countedIn: library.countedIn,
    pagesUnder: library.startsWith.join(' and '),
  })
}

const mostFirst = counted.toSorted(function putMostFirst(first, second) {
  return second.components - first.components
})

const comparison = {
  countedOn: new Date().toISOString().slice(0, 10),
  libraries: mostFirst,
}

writeFileSync(otherLibrariesFile, `${JSON.stringify(comparison, null, 2)}\n`)

for (const { name, components } of mostFirst) {
  console.log(components, name)
}

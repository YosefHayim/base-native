import type { ComponentGroup } from '@/docs/catalogue/component-groups'

import type libraryFacts from './library-facts.json'

type LibraryFacts = typeof libraryFacts

export interface ComparedLibrary {
  name: string
  website: string
  note?: string
  // What the library says about its own future, in its own words.
  notice?: { text: string; source: string }
  components: number
  componentsSource: string
  packages: number
  // Where we read which packages everybody needs.
  packagesSource: string
  packageNames?: string[]
  code: string
  codeSource: string
  web: string
  webSource: string
}

// The best known libraries are drawn as a stack with a parcel for each package,
// so the facts name every package of theirs.
export interface LibraryStack extends ComparedLibrary {
  packageNames: string[]
}

function isStack(library: ComparedLibrary): library is LibraryStack {
  return library.packageNames != null
}

const OUR_PAGES = 'https://touchmade.dev/sitemap.xml'
const SCREEN_GROUP = 'screens'

// The page, the README and the text for assistants all read their numbers here.
// Our own components are counted from the kit, and everything else comes from
// library-facts.json.
export function readComparison(
  facts: LibraryFacts,
  groups: readonly ComponentGroup[],
) {
  const screenGroup = groups.find(function holdsScreens({ id }) {
    return id == SCREEN_GROUP
  })
  const otherGroups = groups.filter(function holdsComponents({ id }) {
    return id != SCREEN_GROUP
  })
  const ourComponents = otherGroups.flatMap(function listComponents(group) {
    return group.components
  })

  if (screenGroup == null) {
    throw new Error('The kit has no group with whole screens.')
  }

  const touchmade: ComparedLibrary = {
    ...facts.touchmade,
    components: ourComponents.length,
    componentsSource: OUR_PAGES,
  }
  const otherLibraries: ComparedLibrary[] = facts.otherLibraries
  const smallerSets = facts.smallerSets.map(function writeSet(smallerSet) {
    return `${smallerSet.name} (${smallerSet.components})`
  })

  // Ours first, and then from the smallest stack to the largest one.
  const otherStacks = otherLibraries.filter(isStack)

  otherStacks.sort(function putSmallestFirst(first, second) {
    return first.packages - second.packages
  })

  const ourStack: LibraryStack = {
    ...touchmade,
    packageNames: facts.touchmade.packageNames,
  }

  return {
    libraries: [touchmade, ...otherLibraries],
    stacks: [ourStack, ...otherStacks],
    // By the name that stands for them in words.json.
    numbers: {
      components: ourComponents.length,
      screens: screenGroup.components.length,
      packages: facts.touchmade.packages,
      expoVersions: facts.touchmade.expoVersions,
      twelvePackages: facts.twelveLibraries.packages,
      otherLibraries: otherLibraries.length,
      // With ours.
      allLibraries: otherLibraries.length + 1,
      appExpo: facts.newApp.expo,
      checkedOn: writeDay(facts.checkedOn),
      countedIn: writeMonth(facts.checkedOn),
      smallerSets: smallerSets.join(', '),
    },
  }
}

export type ComparisonNumbers = ReturnType<typeof readComparison>['numbers']

export function fillNumbers(text: string, numbers: ComparisonNumbers) {
  let filledText = text

  for (const [name, number] of Object.entries(numbers)) {
    filledText = filledText.replaceAll(`{${name}}`, String(number))
  }

  return filledText
}

// "2026-12-31" becomes "31 December 2026", in every country.
export function writeDay(day: string) {
  return new Date(day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

// "2026-12-31" becomes "31 December", beside a text that names the year.
export function writeDayWithoutYear(day: string) {
  return new Date(day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
}

// "2026-12-31" becomes "December 2026".
function writeMonth(day: string) {
  return new Date(day).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

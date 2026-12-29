import {
  type KitListComponent,
  kitComponents,
  kitRoles,
  kitTopics,
} from 'touchmade/kit-command/kit-list.mjs'

import type { DesignSettings } from '@/design-editor/settings'

interface ColorMix {
  name: string
  colors: Pick<DesignSettings, 'brand' | 'corners' | 'shadows'>
}

// Chosen by eye, so every one of them looks good.
export const colorMixes: readonly ColorMix[] = [
  {
    name: 'Lagoon',
    colors: { brand: '#0f766e', corners: 'round', shadows: 'soft' },
  },
  {
    name: 'Ink',
    colors: { brand: '#2563eb', corners: 'soft', shadows: 'soft' },
  },
  {
    name: 'Orchard',
    colors: { brand: '#15803d', corners: 'soft', shadows: 'none' },
  },
  {
    name: 'Clay',
    colors: { brand: '#c2410c', corners: 'round', shadows: 'deep' },
  },
  {
    name: 'Berry',
    colors: { brand: '#db2777', corners: 'round', shadows: 'soft' },
  },
  {
    name: 'Iris',
    colors: { brand: '#7c3aed', corners: 'soft', shadows: 'deep' },
  },
  {
    name: 'Print',
    colors: { brand: null, corners: 'square', shadows: 'none' },
  },
]

interface Mix {
  picks: readonly string[]
  settings: DesignSettings
}

interface Roll extends Mix {
  lockedNames: readonly string[]
  isColorMixLocked: boolean
  // Gives a number from 0 up to 1, such as Math.random.
  random: () => number
}

// Five components that belong together, and colors for them. What is locked
// stays, and so do the screens.
export function rollMix({
  picks,
  settings,
  lockedNames,
  isColorMixLocked,
  random,
}: Roll): Mix {
  const lockedComponents = kitComponents.filter(function isLocked({ name }) {
    return lockedNames.includes(name)
  })
  const topic = chooseOne(listTopicsOfAll(lockedComponents), random)

  const openRoles = kitRoles.filter(function isOpen(role) {
    return lockedComponents.every(function hasAnotherRole(component) {
      return component.role != role
    })
  })

  const newComponents = openRoles.map(function chooseForRole(role) {
    const choices = kitComponents.filter(function fits(component) {
      return component.role == role && component.topics.includes(topic)
    })

    return chooseOne(preferNew(choices, picks), random)
  })

  const namesInMix = [...lockedComponents, ...newComponents].map(readName)
  const pickedComponents = kitComponents
    .map(readName)
    .filter(function isInMix(name) {
      return namesInMix.includes(name)
    })
  const otherPicks = picks.filter(function isNoComponentOfThePage(name) {
    return kitComponents.map(readName).includes(name) == false
  })

  return {
    picks: [...pickedComponents, ...otherPicks],
    settings: rollColors({ settings, isColorMixLocked, random }),
  }
}

function rollColors({
  settings,
  isColorMixLocked,
  random,
}: Pick<Roll, 'settings' | 'isColorMixLocked' | 'random'>) {
  if (isColorMixLocked) {
    return settings
  }

  const otherMixes = colorMixes.filter(function isAnother({ colors }) {
    return colors.brand != settings.brand
  })
  const { colors } = chooseOne(otherMixes, random)

  return { ...settings, ...colors }
}

// Locked components that share no topic leave every topic open.
function listTopicsOfAll(components: readonly KitListComponent[]) {
  const sharedTopics = kitTopics.filter(function fitsAll(topic) {
    return components.every(function hasTopic({ topics }) {
      return topics.includes(topic)
    })
  })

  if (sharedTopics.length == 0) {
    return kitTopics
  }

  return sharedTopics
}

// Another roll shows something else, as long as there is something else.
function preferNew(
  choices: readonly KitListComponent[],
  picks: readonly string[],
) {
  const newChoices = choices.filter(function isNew({ name }) {
    return picks.includes(name) == false
  })

  if (newChoices.length == 0) {
    return choices
  }

  return newChoices
}

function readName({ name }: KitListComponent) {
  return name
}

function chooseOne<Choice>(choices: readonly Choice[], random: () => number) {
  const chosen = choices[Math.floor(random() * choices.length)]

  if (chosen == null) {
    throw new Error('Random has nothing to choose from')
  }

  return chosen
}

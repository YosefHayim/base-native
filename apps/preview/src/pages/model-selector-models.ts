import type { AiModel } from 'touchmade/model-selector'

import copy from '@/copy/model-selector.json'

export const wren: AiModel = {
  id: 'wren',
  name: copy.wren,
  description: copy.wrenGoodAt,
  speed: 4,
  cost: 1,
}

export const heron: AiModel = {
  id: 'heron',
  name: copy.heron,
  description: copy.heronGoodAt,
  speed: 3,
  cost: 2,
  thinking: [
    { level: 'quick', note: copy.heronQuick },
    { level: 'balanced', note: copy.heronBalanced },
    { level: 'deep', note: copy.heronDeep },
  ],
}

export const albatross: AiModel = {
  id: 'albatross',
  name: copy.albatross,
  badge: copy.albatrossBadge,
  description: copy.albatrossGoodAt,
  speed: 1,
  cost: 4,
  thinking: [
    { level: 'balanced', note: copy.albatrossBalanced },
    { level: 'deep', note: copy.albatrossDeep },
    { level: 'deepest', note: copy.albatrossDeepest },
  ],
}

export const magpie: AiModel = {
  id: 'magpie',
  name: copy.magpie,
  description: copy.magpieGoodAt,
  speed: 2,
  cost: 3,
  unavailable: copy.magpieGone,
}

export const birdModels: readonly AiModel[] = [wren, heron, albatross, magpie]

export const hebrewModels: readonly AiModel[] = [
  { ...wren, name: copy.hebrewWren, description: copy.hebrewWrenGoodAt },
  {
    ...heron,
    name: copy.hebrewHeron,
    description: copy.hebrewHeronGoodAt,
    thinking: [
      { level: 'quick', note: copy.hebrewHeronQuick },
      { level: 'balanced', note: copy.hebrewHeronBalanced },
      { level: 'deep', note: copy.hebrewHeronDeep },
    ],
  },
]

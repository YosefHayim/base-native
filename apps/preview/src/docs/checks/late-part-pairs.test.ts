import { describe, expect, test } from 'vitest'
import { sampleLoaders } from '@/docs/catalogue/card-picture-loaders'
import { catalogueCardPictures } from '@/docs/catalogue/catalogue-card-pictures'
import { builtRowParts } from '@/front-page/built-row-parts'
import { rowPartLoaders } from '@/front-page/row-part-loaders'
import { builtScreens } from '@/pricing/booking-app/built-screens'
import { screenLoaders } from '@/pricing/booking-app/screen-loaders'

interface LatePartPair {
  kind: string
  loaders: Readonly<Record<string, () => Promise<unknown>>>
  builtParts: Readonly<Record<string, unknown>>
}

const pairs: readonly LatePartPair[] = [
  { kind: 'sample', loaders: sampleLoaders, builtParts: catalogueCardPictures },
  { kind: 'row part', loaders: rowPartLoaders, builtParts: builtRowParts },
  { kind: 'app screen', loaders: screenLoaders, builtParts: builtScreens },
]

async function loadAll(loaders: LatePartPair['loaders']) {
  const loadedParts = await Promise.all(
    Object.entries(loaders).map(async function loadPart([name, load]) {
      return [name, await load()] as const
    }),
  )

  return new Map(loadedParts)
}

describe('what the build draws and what a visitor loads', function describePairs() {
  test.each(pairs)(
    'is the same component under each name of a $kind',
    async function comparesNames({ loaders, builtParts }) {
      const loadedParts = await loadAll(loaders)
      const names = Object.keys(builtParts)

      const differentNames = names.filter(function isDifferent(name) {
        return loadedParts.get(name) != builtParts[name]
      })

      expect([...loadedParts.keys()].toSorted()).toEqual(names.toSorted())
      expect(differentNames).toEqual([])
    },
    60_000,
  )
})

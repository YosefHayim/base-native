import { createLateParts } from '@/docs/window/late-parts'
import type { CatalogueHref } from './component-groups'

// The small pictures of the components, as in the catalogue.
export const loadedCardPictures = createLateParts<CatalogueHref>(
  async function loadCardPicture(href) {
    // The names of all these files are a large script themselves.
    const { sampleLoaders } = await import('./card-picture-loaders')

    return sampleLoaders[href]()
  },
)

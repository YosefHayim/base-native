import type { CatalogueHref } from './component-groups'
import { createLateParts } from './late-parts'

// The small pictures of the components, as in the catalogue.
export const loadedSamples = createLateParts<CatalogueHref>(
  async function loadSample(href) {
    // The names of all these files are a large script themselves.
    const { sampleLoaders } = await import('./sample-loaders')

    return sampleLoaders[href]()
  },
)

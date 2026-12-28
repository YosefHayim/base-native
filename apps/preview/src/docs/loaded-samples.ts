import type { ComponentType } from 'react'

import type { CatalogueHref } from './catalogue'

type SamplesByHref = Readonly<Record<CatalogueHref, ComponentType>>

const samplesOnTheirWay = new Map<string, Promise<ComponentType>>()
const lostSamples = new Set<string>()
const samplesThatArrived = new Map<string, ComponentType>()

export const loadedSamples = {
  // The build draws every sample at once, so a page is complete without scripts.
  addAll(samples: SamplesByHref) {
    for (const [href, Sample] of Object.entries(samples)) {
      samplesThatArrived.set(href, Sample)
    }
  },

  find(href: CatalogueHref) {
    return samplesThatArrived.get(href)
  },

  load(href: CatalogueHref) {
    const knownSample = samplesOnTheirWay.get(href)

    if (knownSample != null) {
      return knownSample
    }

    const sampleOnItsWay = loadSample(href)

    samplesOnTheirWay.set(href, sampleOnItsWay)

    return sampleOnItsWay
  },

  // For a new try. A lost sample isn't asked for again without this, or a page
  // without a connection would never stop asking.
  forgetLost() {
    for (const href of lostSamples) {
      samplesOnTheirWay.delete(href)
    }

    lostSamples.clear()
  },
}

async function loadSample(href: CatalogueHref) {
  try {
    // The names of all these files are a large script themselves.
    const { sampleLoaders } = await import('./sample-loaders')
    const Sample = await sampleLoaders[href]()

    samplesThatArrived.set(href, Sample)

    return Sample
  } catch (error) {
    lostSamples.add(href)

    throw error
  }
}

import { catalogueSamples } from './catalogue-samples'
import type { CatalogueHref } from './component-groups'
import { SampleFrame } from './samples/sample-frame'

export interface GallerySampleProps {
  href: CatalogueHref
  // The page before stays until this sample is there. Otherwise it is loaded
  // when somebody comes near it.
  isShownFirst?: boolean
  // The page is built without its picture, because the page would be too long
  // for Google: it reads only the first 2 MB.
  isFarDown?: boolean
}

// Only the website loads its samples, see gallery-sample.web.tsx.
export function useSamplesTogether(_hrefs: readonly CatalogueHref[]) {}

// The small picture of a component, as in the catalogue.
export function GallerySample({ href }: GallerySampleProps) {
  const Sample = catalogueSamples[href]

  return (
    <SampleFrame>
      <Sample />
    </SampleFrame>
  )
}

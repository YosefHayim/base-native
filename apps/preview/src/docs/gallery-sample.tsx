import type { CatalogueHref } from './catalogue'
import { catalogueSamples } from './catalogue-samples'
import { SampleFrame } from './samples/sample-frame'

export interface GallerySampleProps {
  href: CatalogueHref
  // The page before stays until this sample is there. Otherwise it is loaded
  // when somebody comes near it.
  isShownFirst?: boolean
}

// The small picture of a component, as in the catalogue.
export function GallerySample({ href }: GallerySampleProps) {
  const Sample = catalogueSamples[href]

  return (
    <SampleFrame>
      <Sample />
    </SampleFrame>
  )
}

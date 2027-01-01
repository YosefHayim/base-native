import { createDesign } from 'touchmade/design'

import { Hero } from '@/compare/hero'
import { compareSections } from '@/compare/late-sections'
import { compareStyleSheet, TOUCHMADE_BLUE } from '@/compare/style-sheet'
import { usePageTheme } from '@/docs/theme/use-page-theme'
import { WakingPart } from '@/docs/window/waking-part'
import { PageDesign } from '@/front-page/page-design'

const touchmadeDesign = createDesign({
  brand: TOUCHMADE_BLUE,
  corners: 'soft',
})

// Touchmade at work, and then beside the other libraries.
export function CompareScreen() {
  const pageTheme = usePageTheme()

  return (
    <PageDesign corners="soft" design={touchmadeDesign}>
      <style>{compareStyleSheet}</style>

      <div data-page-design="" data-theme-scope={pageTheme} id="compare-page">
        <Hero />
        <WakingPart
          name="compareSections"
          partProps={{}}
          parts={compareSections}
          placeId="compare-below"
        />
      </div>
    </PageDesign>
  )
}

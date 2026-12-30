import { useMemo, useState } from 'react'
import { createDesign } from 'touchmade/design'
import { usePageTheme } from '@/docs/theme/use-page-theme'
import { WakingPart } from '@/docs/window/waking-part'

import { type BenchLook, FIRST_HUE } from './bench'
import { writeHueColor } from './brand-hue'
import { Hero } from './hero'
import { HeroRules } from './hero-rules'
import { lateSections } from './late-sections'
import { PageDesign } from './page-design'
import { SectionRules } from './section-rules'

const firstLook: BenchLook = {
  brand: writeHueColor(FIRST_HUE),
  corners: 'soft',
}

export function FrontPage() {
  const [look, setLook] = useState(firstLook)
  const pageTheme = usePageTheme()
  const { brand, corners } = look

  const chosenDesign = useMemo(
    function createChosenDesign() {
      return createDesign({ brand, corners })
    },
    [brand, corners],
  )

  return (
    <PageDesign corners={corners} design={chosenDesign}>
      <HeroRules />
      <SectionRules />

      <div data-page-design="" data-theme-scope={pageTheme}>
        <Hero look={look} onLookChange={setLook} />
        <WakingPart
          name="frontSections"
          partProps={{}}
          parts={lateSections}
          placeId="front-below"
        />
      </div>
    </PageDesign>
  )
}

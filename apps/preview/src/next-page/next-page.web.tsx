import { useMemo, useState } from 'react'
import { createDesign } from 'touchmade/design'

import { usePageTheme } from '@/docs/theme/use-page-theme'
import { RowsDesign } from '@/front-page/rows-design'
import { RowsRules } from '@/front-page/rows-rules'
import { SectionRules } from '@/front-page/section-rules'

import { type BenchLook, FIRST_HUE } from './bench'
import { writeHueColor } from './brand-hue'
import { Hero } from './hero'
import { HeroRules } from './hero-rules'
import { NextSectionRules } from './section-rules'
import { Sections } from './sections'

const firstLook: BenchLook = {
  brand: writeHueColor(FIRST_HUE),
  corners: 'soft',
}

export function NextPage() {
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
    <RowsDesign corners={corners} design={chosenDesign}>
      <RowsRules />
      <SectionRules />
      <HeroRules />
      <NextSectionRules />

      <div data-rows-design="" data-theme-scope={pageTheme}>
        <Hero look={look} onLookChange={setLook} />
        <Sections />
      </div>
    </RowsDesign>
  )
}

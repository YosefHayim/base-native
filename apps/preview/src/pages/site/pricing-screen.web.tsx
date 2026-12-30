import { type CSSProperties, useMemo } from 'react'
import { createDesign } from 'touchmade/design'
import words from '@/copy/pricing.json'
import { ShownDesign } from '@/home/shown-design'
import { Assemble } from '@/pricing/assemble'
import { Buy } from '@/pricing/buy'
import { Compare } from '@/pricing/compare'
import { pitchStyleSheet } from '@/pricing/pitch-style-sheet'
import { Questions } from '@/pricing/questions'
import { Stage } from '@/pricing/row/stage'
import { ScreenChoices } from '@/pricing/screen-choices'
import { pricingStyleSheet } from '@/pricing/style-sheet'
import { useOwnBusiness } from '@/pricing/use-own-business'
import { WithAssistant } from '@/pricing/with-assistant'

// Every screen of the app goes by, in the name and the color of the visitor's
// client. Below it: why a designed app is worth it, and how to get it.
export function PricingScreen() {
  const own = useOwnBusiness()
  const { color } = own.business

  const ownDesign = useMemo(
    function makeOwnDesign() {
      return createDesign({ brand: color, density: 'roomy' })
    },
    [color],
  )

  return (
    <div id="pricing-page" style={{ '--yours': color } as CSSProperties}>
      <style>{pricingStyleSheet}</style>
      <style>{pitchStyleSheet}</style>
      <ShownDesign design={ownDesign}>
        <Stage own={own} />
        <Compare business={own.business} />
        <Assemble business={own.business} />
        <ScreenChoices
          business={own.business}
          copy={words.hand}
          id="pricing-hand"
        />
        <ScreenChoices
          business={own.business}
          copy={words.moments}
          id="pricing-moments"
        />
        <WithAssistant />
        <Buy />
        <Questions />
      </ShownDesign>
    </div>
  )
}

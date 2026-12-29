import { type CSSProperties, useMemo } from 'react'
import { createDesign } from 'touchmade/design'

import { ShownDesign } from '@/home/shown-design'
import { Buy } from '@/pricing/buy'
import { Questions } from '@/pricing/questions'
import { Stage } from '@/pricing/row/stage'
import { pricingStyleSheet } from '@/pricing/style-sheet'
import { useOwnBusiness } from '@/pricing/use-own-business'

// Every screen of the app goes by, in the name and the color of the visitor's
// client. What it costs stands above it, how to get it below.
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
      <ShownDesign design={ownDesign}>
        <Stage own={own} />
        <Buy />
        <Questions />
      </ShownDesign>
    </div>
  )
}

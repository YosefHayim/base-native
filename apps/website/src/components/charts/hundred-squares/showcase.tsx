import { HundredSquares } from 'touchmade/hundred-squares'
import { ChartHeading } from '@/components/charts/chart/heading'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import copy from './words.json'

export function HundredSquaresShowcase() {
  return (
    <ShowcaseSheet>
      <ChartHeading line={copy.showcaseLine} title={copy.showcaseTitle} />

      <HundredSquares
        entrance="none"
        formatValue={writeNights}
        label={copy.showcaseLabel}
        parts={copy.showcaseParts}
      />
    </ShowcaseSheet>
  )
}

function writeNights(amount: number) {
  return amount.toLocaleString('en')
}

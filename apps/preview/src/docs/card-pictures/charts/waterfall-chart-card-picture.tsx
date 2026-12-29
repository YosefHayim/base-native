import { WaterfallChart } from 'touchmade/waterfall-chart'

import copy from '@/copy/waterfall-chart.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function WaterfallChartCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={330} cardPictureWidth={300}>
      <WaterfallChart
        entrance="none"
        label={copy.sampleLabel}
        start={copy.sampleStart}
        steps={copy.sampleSteps}
      />
    </FittedCardPicture>
  )
}

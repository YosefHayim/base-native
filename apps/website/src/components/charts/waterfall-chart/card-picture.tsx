import { WaterfallChart } from 'touchmade/waterfall-chart'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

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

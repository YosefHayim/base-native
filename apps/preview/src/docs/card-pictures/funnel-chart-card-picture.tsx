import { FunnelChart } from 'touchmade/funnel-chart'

import copy from '@/copy/funnel-chart.json'

import { FittedCardPicture } from './card-picture-frame'

export function FunnelChartCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={320} cardPictureWidth={300}>
      <FunnelChart
        entrance="none"
        label={copy.sampleLabel}
        steps={copy.sampleSteps}
      />
    </FittedCardPicture>
  )
}

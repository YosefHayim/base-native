import { LivePill } from 'touchmade/live-pill'

import copy from '@/copy/live-pill.json'
import {
  DELIVERY_GREEN,
  StepMark,
} from '@/examples/feedback/live-pill-showcase'

export function LivePillCardPicture() {
  return (
    <LivePill
      color={DELIVERY_GREEN}
      description={copy.sampleDescription}
      layout="compact"
      leading={<StepMark mark="pot" />}
      progress={0.3}
      title={copy.sampleTitle}
    />
  )
}

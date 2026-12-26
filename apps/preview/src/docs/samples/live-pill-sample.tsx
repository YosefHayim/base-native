import { LivePill } from 'base-native/live-pill'

import copy from '@/copy/live-pill.json'
import { DELIVERY_GREEN, StepMark } from '@/pages/live-pill-showcase'

export function LivePillSample() {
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

import { LivePill } from 'touchmade/live-pill'
import { DELIVERY_GREEN, StepMark } from './showcase'
import copy from './words.json'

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

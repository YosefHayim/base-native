import { CompareChanges } from 'touchmade/compare-changes'

import copy from '@/copy/compare-changes.json'

import { FittedSample } from './sample-frame'

const [firstBefore, rentBefore] = copy.agreementBefore.split('\n')
const [firstAfter, rentAfter] = copy.agreementAfter.split('\n')

export function CompareChangesSample() {
  return (
    <FittedSample sampleHeight={186} sampleWidth={300}>
      <CompareChanges
        after={`${firstAfter}\n${rentAfter}`}
        before={`${firstBefore}\n${rentBefore}`}
        entrance="none"
        label={copy.showcaseLabel}
        layout="column"
      />
    </FittedSample>
  )
}

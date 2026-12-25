import { MarketingHeaderSection } from 'base-native/marketing-header-sections'

import copy from '@/copy/marketing-header-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingHeaderSectionsSample() {
  return (
    <FittedSample
      sampleHeight={headerSampleHeight}
      sampleWidth={headerSampleWidth}
    >
      <MarketingHeaderSection
        actions={headerActions}
        alignment="center"
        content="buttons"
        entrance="none"
        links={headerLinks}
        tone="default"
        wordmark={copy.wordmark}
      />
    </FittedSample>
  )
}

const headerLinks = [
  { id: 'product', label: copy.linkProduct },
  { id: 'solutions', label: copy.linkSolutions },
  { id: 'pricing', label: copy.linkPricing },
]

const headerActions = [
  { id: 'sign-in', label: copy.actionSignIn },
  { id: 'start', isPrimary: true, label: copy.actionStart },
]

const headerSampleWidth = 320
const headerSampleHeight = 146

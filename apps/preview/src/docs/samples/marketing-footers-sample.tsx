import { MarketingFooter } from 'base-native/marketing-footers'

import copy from '@/copy/marketing-footers.json'

import { FittedSample } from './sample-frame'

export function MarketingFootersSample() {
  const shownGroups = copy.groups.slice(0, 3)
  const shortCopy = { ...copy, groups: shownGroups }

  return (
    <FittedSample
      sampleHeight={footerSampleHeight}
      sampleWidth={footerSampleWidth}
    >
      <MarketingFooter copy={shortCopy} entrance="none" layout="large-01" />
    </FittedSample>
  )
}

const footerSampleWidth = 500
const footerSampleHeight = 319

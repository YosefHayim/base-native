import { TimeZoneRibbon } from 'base-native/time-zone-ribbon'

import copy from '@/copy/time-zone-ribbon.json'

import { FittedSample } from './sample-frame'

export function TimeZoneRibbonSample() {
  return (
    <FittedSample sampleHeight={SAMPLE_HEIGHT} sampleWidth={SAMPLE_WIDTH}>
      <TimeZoneRibbon
        cities={cities}
        defaultValue={ALMOST_NOON}
        label={copy.showcaseLabel}
      />
    </FittedSample>
  )
}

const SAMPLE_WIDTH = 280
const SAMPLE_HEIGHT = 224
const ALMOST_NOON = 690

const cities = [copy.homeCity, copy.awayCity, copy.thirdCity]

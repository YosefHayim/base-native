import {
  MarketingNewsletterCta,
  type MarketingNewsletterCtaLayout,
} from 'base-native/marketing-newsletter-ctas'

import copy from '@/copy/marketing-newsletter-ctas.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface NewsletterSample {
  api: string
  layout: MarketingNewsletterCtaLayout
  name: string
}

const IPHONE_SAMPLES: readonly NewsletterSample[] = [
  {
    api: copy.iphone01Api,
    layout: 'iphone01',
    name: copy.iphone01Name,
  },
  {
    api: copy.iphone02Api,
    layout: 'iphone02',
    name: copy.iphone02Name,
  },
  {
    api: copy.iphone03Api,
    layout: 'iphone03',
    name: copy.iphone03Name,
  },
  {
    api: copy.iphone04Api,
    layout: 'iphone04',
    name: copy.iphone04Name,
  },
]

const SCREEN_SAMPLES: readonly NewsletterSample[] = [
  {
    api: copy.screen01Api,
    layout: 'screen01',
    name: copy.screen01Name,
  },
  {
    api: copy.screen02Api,
    layout: 'screen02',
    name: copy.screen02Name,
  },
  {
    api: copy.screen03Api,
    layout: 'screen03',
    name: copy.screen03Name,
  },
  {
    api: copy.screen04Api,
    layout: 'screen04',
    name: copy.screen04Name,
  },
]

const CARD_SAMPLES: readonly NewsletterSample[] = [
  {
    api: copy.horizontalCardApi,
    layout: 'horizontalCard',
    name: copy.horizontalCardName,
  },
  {
    api: copy.verticalCardApi,
    layout: 'verticalCard',
    name: copy.verticalCardName,
  },
  {
    api: copy.horizontalCardBrandApi,
    layout: 'horizontalCardBrand',
    name: copy.horizontalCardBrandName,
  },
  {
    api: copy.verticalCardBrandApi,
    layout: 'verticalCardBrand',
    name: copy.verticalCardBrandName,
  },
]

const SIMPLE_SAMPLES: readonly NewsletterSample[] = [
  {
    api: copy.simpleCenteredApi,
    layout: 'simpleCentered',
    name: copy.simpleCenteredName,
  },
  {
    api: copy.simpleLeftApi,
    layout: 'simpleLeft',
    name: copy.simpleLeftName,
  },
  {
    api: copy.simpleCenteredBrandApi,
    layout: 'simpleCenteredBrand',
    name: copy.simpleCenteredBrandName,
  },
  {
    api: copy.simpleLeftBrandApi,
    layout: 'simpleLeftBrand',
    name: copy.simpleLeftBrandName,
  },
]

function showNewsletterSample(sample: NewsletterSample) {
  return (
    <SampleCase
      key={sample.layout}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <MarketingNewsletterCta
        entrance="none"
        layout={sample.layout}
        words={copy.words}
      />
    </SampleCase>
  )
}

export function MarketingNewsletterCtaPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.iphoneGroupNote} title={copy.iphoneGroupTitle}>
        {IPHONE_SAMPLES.map(showNewsletterSample)}
      </SampleGroup>

      <SampleGroup note={copy.screenGroupNote} title={copy.screenGroupTitle}>
        {SCREEN_SAMPLES.map(showNewsletterSample)}
      </SampleGroup>

      <SampleGroup note={copy.cardGroupNote} title={copy.cardGroupTitle}>
        {CARD_SAMPLES.map(showNewsletterSample)}
      </SampleGroup>

      <SampleGroup note={copy.simpleGroupNote} title={copy.simpleGroupTitle}>
        {SIMPLE_SAMPLES.map(showNewsletterSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

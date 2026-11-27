import {
  MarketingCtaSections,
  type MarketingCtaContent,
  type MarketingCtaDesign,
} from 'base-native/marketing-cta-sections'
import copy from '@/copy/marketing-cta-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface MarketingCtaSample {
  api: string
  design: MarketingCtaDesign
  name: string
}

const CTA_CONTENT: MarketingCtaContent = {
  attribution: copy.attribution,
  body: copy.body,
  eyebrow: copy.eyebrow,
  footnote: copy.footnote,
  headline: copy.headline,
  imageLabel: copy.imageLabel,
  logos: copy.logos,
  metricFigure: copy.metricFigure,
  metricLabel: copy.metricLabel,
  primaryLabel: copy.primaryLabel,
  quote: copy.quote,
  screenLines: copy.screenLines,
  screenTitle: copy.screenTitle,
  secondaryLabel: copy.secondaryLabel,
}

const CTA_SAMPLES: readonly MarketingCtaSample[] = [
  {
    api: copy.simpleCenteredApi,
    design: 'simpleCentered',
    name: copy.simpleCenteredName,
  },
  {
    api: copy.simpleLeftApi,
    design: 'simpleLeft',
    name: copy.simpleLeftName,
  },
  {
    api: copy.simpleLogos01Api,
    design: 'simpleLogos01',
    name: copy.simpleLogos01Name,
  },
  {
    api: copy.simpleLogos02Api,
    design: 'simpleLogos02',
    name: copy.simpleLogos02Name,
  },
  {
    api: copy.splitImage01Api,
    design: 'splitImage01',
    name: copy.splitImage01Name,
  },
  {
    api: copy.splitImage02Api,
    design: 'splitImage02',
    name: copy.splitImage02Name,
  },
  {
    api: copy.splitImage03Api,
    design: 'splitImage03',
    name: copy.splitImage03Name,
  },
  {
    api: copy.splitImage04Api,
    design: 'splitImage04',
    name: copy.splitImage04Name,
  },
  {
    api: copy.splitImageQuote01Api,
    design: 'splitImageQuote01',
    name: copy.splitImageQuote01Name,
  },
  {
    api: copy.splitImageQuote02Api,
    design: 'splitImageQuote02',
    name: copy.splitImageQuote02Name,
  },
  {
    api: copy.splitImageQuote03Api,
    design: 'splitImageQuote03',
    name: copy.splitImageQuote03Name,
  },
  {
    api: copy.splitImageQuote04Api,
    design: 'splitImageQuote04',
    name: copy.splitImageQuote04Name,
  },
  {
    api: copy.iphoneMockup01Api,
    design: 'iphoneMockup01',
    name: copy.iphoneMockup01Name,
  },
  {
    api: copy.iphoneMockup02Api,
    design: 'iphoneMockup02',
    name: copy.iphoneMockup02Name,
  },
  {
    api: copy.iphoneMockup03Api,
    design: 'iphoneMockup03',
    name: copy.iphoneMockup03Name,
  },
  {
    api: copy.iphoneMockup04Api,
    design: 'iphoneMockup04',
    name: copy.iphoneMockup04Name,
  },
  {
    api: copy.screenMockup01Api,
    design: 'screenMockup01',
    name: copy.screenMockup01Name,
  },
  {
    api: copy.screenMockup02Api,
    design: 'screenMockup02',
    name: copy.screenMockup02Name,
  },
  {
    api: copy.screenMockup03Api,
    design: 'screenMockup03',
    name: copy.screenMockup03Name,
  },
  {
    api: copy.screenMockup04Api,
    design: 'screenMockup04',
    name: copy.screenMockup04Name,
  },
  {
    api: copy.abstractImagesApi,
    design: 'abstractImages',
    name: copy.abstractImagesName,
  },
  {
    api: copy.horizontalCardApi,
    design: 'horizontalCard',
    name: copy.horizontalCardName,
  },
  {
    api: copy.verticalCardApi,
    design: 'verticalCard',
    name: copy.verticalCardName,
  },
  {
    api: copy.centeredBrandApi,
    design: 'centeredBrand',
    name: copy.centeredBrandName,
  },
  {
    api: copy.leftBrandApi,
    design: 'leftBrand',
    name: copy.leftBrandName,
  },
  {
    api: copy.logosBrand01Api,
    design: 'logosBrand01',
    name: copy.logosBrand01Name,
  },
  {
    api: copy.logosBrand02Api,
    design: 'logosBrand02',
    name: copy.logosBrand02Name,
  },
  {
    api: copy.abstractImagesBrandApi,
    design: 'abstractImagesBrand',
    name: copy.abstractImagesBrandName,
  },
  {
    api: copy.horizontalCardBrandApi,
    design: 'horizontalCardBrand',
    name: copy.horizontalCardBrandName,
  },
  {
    api: copy.verticalCardBrandApi,
    design: 'verticalCardBrand',
    name: copy.verticalCardBrandName,
  },
]

function showMarketingCtaSample(sample: MarketingCtaSample) {
  return (
    <SampleCase
      key={sample.design}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <MarketingCtaSections
        content={CTA_CONTENT}
        design={sample.design}
        entrance="none"
      />
    </SampleCase>
  )
}

export function MarketingCtaSectionsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {CTA_SAMPLES.map(showMarketingCtaSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

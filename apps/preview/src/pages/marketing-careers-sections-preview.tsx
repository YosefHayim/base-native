import {
  MarketingCareersSections,
  type MarketingCareersVariant,
} from 'base-native/marketing-careers-sections'
import copy from '@/copy/marketing-careers-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface CareersSample {
  api: string
  name: string
  variant: MarketingCareersVariant
}

const CAREERS_SAMPLES: readonly CareersSample[] = [
  {
    api: copy.simple01Api,
    name: copy.simple01Name,
    variant: 'simple01',
  },
  {
    api: copy.simple02Api,
    name: copy.simple02Name,
    variant: 'simple02',
  },
  {
    api: copy.simple03Api,
    name: copy.simple03Name,
    variant: 'simple03',
  },
  {
    api: copy.simple04Api,
    name: copy.simple04Name,
    variant: 'simple04',
  },
  {
    api: copy.card01Api,
    name: copy.card01Name,
    variant: 'card01',
  },
  {
    api: copy.card02Api,
    name: copy.card02Name,
    variant: 'card02',
  },
  {
    api: copy.card03Api,
    name: copy.card03Name,
    variant: 'card03',
  },
  {
    api: copy.card04Api,
    name: copy.card04Name,
    variant: 'card04',
  },
  {
    api: copy.brand01Api,
    name: copy.brand01Name,
    variant: 'simpleBrand01',
  },
  {
    api: copy.brand02Api,
    name: copy.brand02Name,
    variant: 'simpleBrand02',
  },
  {
    api: copy.brand03Api,
    name: copy.brand03Name,
    variant: 'simpleBrand03',
  },
  {
    api: copy.brand04Api,
    name: copy.brand04Name,
    variant: 'simpleBrand04',
  },
]

function pickSampleTitle(variant: MarketingCareersVariant): string {
  switch (variant) {
    case 'simple01':
    case 'simple02':
    case 'simple03':
    case 'simple04':
      return copy.simpleTitle

    case 'card01':
    case 'card02':
    case 'card03':
    case 'card04':
      return copy.cardTitle

    case 'simpleBrand01':
    case 'simpleBrand02':
    case 'simpleBrand03':
    case 'simpleBrand04':
      return copy.brandTitle
  }
}

function showCareersSample(sample: CareersSample) {
  return (
    <SampleCase
      key={sample.variant}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <MarketingCareersSections
        eyebrow={copy.eyebrow}
        entrance="none"
        featureLabel={copy.featureLabel}
        openings={copy.roles}
        primaryLabel={copy.primaryLabel}
        secondaryLabel={copy.secondaryLabel}
        supporting={copy.supporting}
        title={pickSampleTitle(sample.variant)}
        variant={sample.variant}
        viewLabel={copy.viewLabel}
      />
    </SampleCase>
  )
}

export function MarketingCareersSectionsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {CAREERS_SAMPLES.map(showCareersSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

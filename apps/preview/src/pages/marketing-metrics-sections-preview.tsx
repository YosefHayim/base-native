import {
  MarketingMetricsSection,
  type MetricsVariant,
} from 'base-native/marketing-metrics-sections'
import copy from '@/copy/marketing-metrics-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const sectionCopy = {
  eyebrow: copy.eyebrow,
  headline: copy.headline,
  imageLabel: copy.imageLabel,
  metrics: copy.metrics,
  primaryLabel: copy.primaryLabel,
  secondaryLabel: copy.secondaryLabel,
  supporting: copy.supporting,
}

interface MetricsCase {
  api: string
  id: MetricsVariant
  name: string
}

const LIGHT_CASES: readonly MetricsCase[] = [
  {
    api: copy.lightGrayCardApi,
    id: 'lightGrayCard',
    name: copy.lightGrayCardName,
  },
  {
    api: copy.simpleActions01Api,
    id: 'simpleActions01',
    name: copy.simpleActions01Name,
  },
  {
    api: copy.simpleActions02Api,
    id: 'simpleActions02',
    name: copy.simpleActions02Name,
  },
  {
    api: copy.imageCards01Api,
    id: 'imageCards01',
    name: copy.imageCards01Name,
  },
  {
    api: copy.imageCards02Api,
    id: 'imageCards02',
    name: copy.imageCards02Name,
  },
  {
    api: copy.accentLineApi,
    id: 'accentLine',
    name: copy.accentLineName,
  },
  {
    api: copy.centeredTextApi,
    id: 'centeredText',
    name: copy.centeredTextName,
  },
  {
    api: copy.minimalCenteredTextApi,
    id: 'minimalCenteredText',
    name: copy.minimalCenteredTextName,
  },
  {
    api: copy.splitImage01Api,
    id: 'splitImage01',
    name: copy.splitImage01Name,
  },
  {
    api: copy.splitImage02Api,
    id: 'splitImage02',
    name: copy.splitImage02Name,
  },
]

const BRAND_CASES: readonly MetricsCase[] = [
  {
    api: copy.darkBrandCardApi,
    id: 'darkBrandCard',
    name: copy.darkBrandCardName,
  },
  {
    api: copy.accentLineBrandApi,
    id: 'accentLineBrand',
    name: copy.accentLineBrandName,
  },
  {
    api: copy.centeredTextBrandApi,
    id: 'centeredTextBrand',
    name: copy.centeredTextBrandName,
  },
  {
    api: copy.minimalCenteredTextBrandApi,
    id: 'minimalCenteredTextBrand',
    name: copy.minimalCenteredTextBrandName,
  },
  {
    api: copy.splitImage01BrandApi,
    id: 'splitImage01Brand',
    name: copy.splitImage01BrandName,
  },
  {
    api: copy.splitImage02BrandApi,
    id: 'splitImage02Brand',
    name: copy.splitImage02BrandName,
  },
]

function showCase(sample: MetricsCase) {
  return (
    <SampleCase key={sample.id} api={sample.api} name={sample.name} span="full">
      <MarketingMetricsSection
        copy={sectionCopy}
        entrance="none"
        variant={sample.id}
      />
    </SampleCase>
  )
}

export function MarketingMetricsSectionsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.lightNote} title={copy.lightTitle}>
        {LIGHT_CASES.map(showCase)}
      </SampleGroup>

      <SampleGroup note={copy.brandNote} title={copy.brandTitle}>
        {BRAND_CASES.map(showCase)}
      </SampleGroup>
    </SampleBoard>
  )
}

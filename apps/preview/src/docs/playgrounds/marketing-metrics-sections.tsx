import { MarketingMetricsSection } from 'base-native/marketing-metrics-sections'

import copy from '@/copy/marketing-metrics-sections.json'

import { createPlayground } from '../playground-section/playground'

const quarter = {
  ...copy.showcase.firstQuarter,
  imageLabel: copy.imageLabel,
}

export const marketingMetricsSectionsPlayground = createPlayground({
  control: MarketingMetricsSection,
  apiRows: copy.api,
  importsByPath: {
    'base-native/marketing-metrics-sections': { MarketingMetricsSection },
  },
  start: <MarketingMetricsSection layout="centeredText" copy={quarter} />,
  kinds: {
    layout: {
      type: 'choice',
      choices: [
        'lightGrayCard',
        'darkBrandCard',
        'simpleActions01',
        'simpleActions02',
        'imageCards01',
        'imageCards02',
        'accentLine',
        'centeredText',
        'minimalCenteredText',
        'splitImage01',
        'splitImage02',
        'accentLineBrand',
        'centeredTextBrand',
        'minimalCenteredTextBrand',
        'splitImage01Brand',
        'splitImage02Brand',
      ],
    },
  },
  isWide: true,
})

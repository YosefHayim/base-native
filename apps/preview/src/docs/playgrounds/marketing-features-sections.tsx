import { MarketingFeaturesSection } from 'base-native/marketing-features-sections'

import copy from '@/copy/marketing-features-sections.json'

import { createPlayground } from '../playground-section/playground'

const shownFeatures = copy.items.slice(0, 4)

export const marketingFeaturesSectionsPlayground = createPlayground({
  control: MarketingFeaturesSection,
  apiRows: copy.api,
  importsByPath: {
    'base-native/marketing-features-sections': { MarketingFeaturesSection },
  },
  start: (
    <MarketingFeaturesSection
      layout="iconCards01"
      eyebrow={copy.eyebrow}
      title={copy.sectionTitle}
      description={copy.supporting}
      items={shownFeatures}
      primaryLabel={copy.primaryLabel}
      secondaryLabel={copy.secondaryLabel}
      mockupLabel={copy.mockupLabel}
      imageLabel={copy.imageLabel}
      integrationLabel={copy.integrationLabel}
      integrations={copy.integrations}
      tabs={copy.tabs}
    />
  ),
  kinds: {
    layout: {
      type: 'choice',
      choices: [
        'alternating01',
        'alternating02',
        'alternating03',
        'alternating04',
        'simpleIcons01',
        'simpleIcons02',
        'simpleIcons03',
        'simpleIcons04',
        'iconsAndImage01',
        'iconsAndImage02',
        'iconsAndImage03',
        'iconsAndImage04',
        'iconCards01',
        'iconCards02',
        'centerMockup01',
        'centerMockup02',
        'iconsAndMockup01',
        'iconsAndMockup02',
        'iconsAndMockup03',
        'iconsAndMockup04',
        'iconsAndMockup05',
        'iconsAndMockup06',
        'iconsAndMockup07',
        'iconsAndMockup08',
        'largeScreenMockup01',
        'largeScreenMockup02',
        'tabsMockup01',
        'tabsMockup02',
        'tabsMockup03',
        'tabsMockup04',
        'tabsMockup05',
        'tabsMockup06',
        'tabsMockup07',
        'tabsMockup08',
        'tabsMockup09',
        'tabsMockup10',
        'tabsMockup11',
        'tabsMockup12',
        'integrationIcons01',
        'integrationIcons02',
        'integrationIcons03',
        'integrationIcons04',
        'simpleIconsBrand01',
        'simpleIconsBrand02',
        'simpleIconsBrand03',
        'simpleIconsBrand04',
      ],
    },
  },
  isWide: true,
})

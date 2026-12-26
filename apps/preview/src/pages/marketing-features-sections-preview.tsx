import {
  type FeatureLayout,
  MarketingFeaturesSection,
} from 'base-native/marketing-features-sections'

import copy from '@/copy/marketing-features-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface FeaturePreviewGroup {
  designs: readonly FeatureLayout[]
  note: string
  title: string
}

const FEATURE_PREVIEW_GROUPS: readonly FeaturePreviewGroup[] = [
  {
    designs: [
      'alternating01',
      'alternating02',
      'alternating03',
      'alternating04',
    ] satisfies readonly FeatureLayout[],
    note: copy.groups.alternating.note,
    title: copy.groups.alternating.title,
  },
  {
    designs: [
      'simpleIcons01',
      'simpleIcons02',
      'simpleIcons03',
      'simpleIcons04',
    ] satisfies readonly FeatureLayout[],
    note: copy.groups.simpleIcons.note,
    title: copy.groups.simpleIcons.title,
  },
  {
    designs: [
      'iconsAndImage01',
      'iconsAndImage02',
      'iconsAndImage03',
      'iconsAndImage04',
    ] satisfies readonly FeatureLayout[],
    note: copy.groups.iconsAndImage.note,
    title: copy.groups.iconsAndImage.title,
  },
  {
    designs: ['iconCards01', 'iconCards02'] satisfies readonly FeatureLayout[],
    note: copy.groups.iconCards.note,
    title: copy.groups.iconCards.title,
  },
  {
    designs: [
      'centerMockup01',
      'centerMockup02',
    ] satisfies readonly FeatureLayout[],
    note: copy.groups.centerMockup.note,
    title: copy.groups.centerMockup.title,
  },
  {
    designs: [
      'iconsAndMockup01',
      'iconsAndMockup02',
      'iconsAndMockup03',
      'iconsAndMockup04',
      'iconsAndMockup05',
      'iconsAndMockup06',
      'iconsAndMockup07',
      'iconsAndMockup08',
    ] satisfies readonly FeatureLayout[],
    note: copy.groups.iconsAndMockup.note,
    title: copy.groups.iconsAndMockup.title,
  },
  {
    designs: [
      'largeScreenMockup01',
      'largeScreenMockup02',
    ] satisfies readonly FeatureLayout[],
    note: copy.groups.largeScreenMockup.note,
    title: copy.groups.largeScreenMockup.title,
  },
  {
    designs: [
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
    ] satisfies readonly FeatureLayout[],
    note: copy.groups.tabsMockup.note,
    title: copy.groups.tabsMockup.title,
  },
  {
    designs: [
      'integrationIcons01',
      'integrationIcons02',
      'integrationIcons03',
      'integrationIcons04',
    ] satisfies readonly FeatureLayout[],
    note: copy.groups.integrationIcons.note,
    title: copy.groups.integrationIcons.title,
  },
  {
    designs: [
      'simpleIconsBrand01',
      'simpleIconsBrand02',
      'simpleIconsBrand03',
      'simpleIconsBrand04',
    ] satisfies readonly FeatureLayout[],
    note: copy.groups.simpleIconsBrand.note,
    title: copy.groups.simpleIconsBrand.title,
  },
]

function showFeatureSample(design: FeatureLayout) {
  const words = copy.designs[design]
  const hasTabs = design.startsWith('tabsMockup')
  const hasIntegrations = design.startsWith('integrationIcons')

  return (
    <SampleCase key={design} api={words.api} name={words.name} span="full">
      <MarketingFeaturesSection
        layout={design}
        entrance="none"
        eyebrow={copy.eyebrow}
        imageLabel={copy.imageLabel}
        integrationLabel={copy.integrationLabel}
        integrations={hasIntegrations ? copy.integrations : null}
        items={copy.items}
        mockupLabel={copy.mockupLabel}
        primaryLabel={copy.primaryLabel}
        secondaryLabel={copy.secondaryLabel}
        description={copy.supporting}
        tabs={hasTabs ? copy.tabs : null}
        title={copy.sectionTitle}
      />
    </SampleCase>
  )
}

function showFeatureGroup(group: FeaturePreviewGroup) {
  return (
    <SampleGroup key={group.title} note={group.note} title={group.title}>
      {group.designs.map(showFeatureSample)}
    </SampleGroup>
  )
}

export function MarketingFeaturesSectionsPreview() {
  return (
    <SampleBoard>{FEATURE_PREVIEW_GROUPS.map(showFeatureGroup)}</SampleBoard>
  )
}

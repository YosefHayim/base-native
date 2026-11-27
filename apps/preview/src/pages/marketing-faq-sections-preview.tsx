import {
  type MarketingFaqDesign,
  type MarketingFaqItem,
  MarketingFaqSection,
} from 'base-native/marketing-faq-sections'
import copy from '@/copy/marketing-faq-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface FaqSample {
  actionLabel: string
  api: string
  design: MarketingFaqDesign
  eyebrow: string
  heading: string
  items: readonly MarketingFaqItem[]
  name: string
  supporting: string
}

interface FaqSampleGroup {
  note: string
  samples: readonly FaqSample[]
  title: string
}

const SIMPLE_SAMPLES: readonly FaqSample[] = [
  {
    actionLabel: copy.simple01Action,
    api: copy.simple01Api,
    design: 'simple01',
    eyebrow: copy.simple01Eyebrow,
    heading: copy.simple01Heading,
    items: copy.ordersItems,
    name: copy.simple01Case,
    supporting: copy.simple01Supporting,
  },
  {
    actionLabel: copy.simple02Action,
    api: copy.simple02Api,
    design: 'simple02',
    eyebrow: copy.simple02Eyebrow,
    heading: copy.simple02Heading,
    items: copy.billingItems,
    name: copy.simple02Case,
    supporting: copy.simple02Supporting,
  },
  {
    actionLabel: copy.simple03Action,
    api: copy.simple03Api,
    design: 'simple03',
    eyebrow: copy.simple03Eyebrow,
    heading: copy.simple03Heading,
    items: copy.accountItems,
    name: copy.simple03Case,
    supporting: copy.simple03Supporting,
  },
  {
    actionLabel: copy.simple04Action,
    api: copy.simple04Api,
    design: 'simple04',
    eyebrow: copy.simple04Eyebrow,
    heading: copy.simple04Heading,
    items: copy.supportItems,
    name: copy.simple04Case,
    supporting: copy.simple04Supporting,
  },
]

const ACCORDION_SAMPLES: readonly FaqSample[] = [
  {
    actionLabel: copy.accordion01Action,
    api: copy.accordion01Api,
    design: 'accordion01',
    eyebrow: copy.accordion01Eyebrow,
    heading: copy.accordion01Heading,
    items: copy.ordersItems,
    name: copy.accordion01Case,
    supporting: copy.accordion01Supporting,
  },
  {
    actionLabel: copy.accordion02Action,
    api: copy.accordion02Api,
    design: 'accordion02',
    eyebrow: copy.accordion02Eyebrow,
    heading: copy.accordion02Heading,
    items: copy.billingItems,
    name: copy.accordion02Case,
    supporting: copy.accordion02Supporting,
  },
  {
    actionLabel: copy.accordion03Action,
    api: copy.accordion03Api,
    design: 'accordion03',
    eyebrow: copy.accordion03Eyebrow,
    heading: copy.accordion03Heading,
    items: copy.accountItems,
    name: copy.accordion03Case,
    supporting: copy.accordion03Supporting,
  },
  {
    actionLabel: copy.accordion04Action,
    api: copy.accordion04Api,
    design: 'accordion04',
    eyebrow: copy.accordion04Eyebrow,
    heading: copy.accordion04Heading,
    items: copy.supportItems,
    name: copy.accordion04Case,
    supporting: copy.accordion04Supporting,
  },
]

const SIMPLE_BRAND_SAMPLES: readonly FaqSample[] = [
  {
    actionLabel: copy.simpleBrand01Action,
    api: copy.simpleBrand01Api,
    design: 'simpleBrand01',
    eyebrow: copy.simpleBrand01Eyebrow,
    heading: copy.simpleBrand01Heading,
    items: copy.ordersItems,
    name: copy.simpleBrand01Case,
    supporting: copy.simpleBrand01Supporting,
  },
  {
    actionLabel: copy.simpleBrand02Action,
    api: copy.simpleBrand02Api,
    design: 'simpleBrand02',
    eyebrow: copy.simpleBrand02Eyebrow,
    heading: copy.simpleBrand02Heading,
    items: copy.billingItems,
    name: copy.simpleBrand02Case,
    supporting: copy.simpleBrand02Supporting,
  },
  {
    actionLabel: copy.simpleBrand03Action,
    api: copy.simpleBrand03Api,
    design: 'simpleBrand03',
    eyebrow: copy.simpleBrand03Eyebrow,
    heading: copy.simpleBrand03Heading,
    items: copy.accountItems,
    name: copy.simpleBrand03Case,
    supporting: copy.simpleBrand03Supporting,
  },
  {
    actionLabel: copy.simpleBrand04Action,
    api: copy.simpleBrand04Api,
    design: 'simpleBrand04',
    eyebrow: copy.simpleBrand04Eyebrow,
    heading: copy.simpleBrand04Heading,
    items: copy.supportItems,
    name: copy.simpleBrand04Case,
    supporting: copy.simpleBrand04Supporting,
  },
]

const ACCORDION_BRAND_SAMPLES: readonly FaqSample[] = [
  {
    actionLabel: copy.accordionBrand01Action,
    api: copy.accordionBrand01Api,
    design: 'accordionBrand01',
    eyebrow: copy.accordionBrand01Eyebrow,
    heading: copy.accordionBrand01Heading,
    items: copy.ordersItems,
    name: copy.accordionBrand01Case,
    supporting: copy.accordionBrand01Supporting,
  },
  {
    actionLabel: copy.accordionBrand02Action,
    api: copy.accordionBrand02Api,
    design: 'accordionBrand02',
    eyebrow: copy.accordionBrand02Eyebrow,
    heading: copy.accordionBrand02Heading,
    items: copy.billingItems,
    name: copy.accordionBrand02Case,
    supporting: copy.accordionBrand02Supporting,
  },
  {
    actionLabel: copy.accordionBrand03Action,
    api: copy.accordionBrand03Api,
    design: 'accordionBrand03',
    eyebrow: copy.accordionBrand03Eyebrow,
    heading: copy.accordionBrand03Heading,
    items: copy.accountItems,
    name: copy.accordionBrand03Case,
    supporting: copy.accordionBrand03Supporting,
  },
  {
    actionLabel: copy.accordionBrand04Action,
    api: copy.accordionBrand04Api,
    design: 'accordionBrand04',
    eyebrow: copy.accordionBrand04Eyebrow,
    heading: copy.accordionBrand04Heading,
    items: copy.supportItems,
    name: copy.accordionBrand04Case,
    supporting: copy.accordionBrand04Supporting,
  },
]

const FAQ_SAMPLE_GROUPS: readonly FaqSampleGroup[] = [
  {
    note: copy.simpleNote,
    samples: SIMPLE_SAMPLES,
    title: copy.simpleTitle,
  },
  {
    note: copy.accordionNote,
    samples: ACCORDION_SAMPLES,
    title: copy.accordionTitle,
  },
  {
    note: copy.simpleBrandNote,
    samples: SIMPLE_BRAND_SAMPLES,
    title: copy.simpleBrandTitle,
  },
  {
    note: copy.accordionBrandNote,
    samples: ACCORDION_BRAND_SAMPLES,
    title: copy.accordionBrandTitle,
  },
]

function showFaqSample(sample: FaqSample) {
  return (
    <SampleCase
      key={sample.design}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <MarketingFaqSection
        actionLabel={sample.actionLabel}
        design={sample.design}
        entrance="none"
        eyebrow={sample.eyebrow}
        items={sample.items}
        supporting={sample.supporting}
        title={sample.heading}
      />
    </SampleCase>
  )
}

function showFaqGroup(group: FaqSampleGroup) {
  return (
    <SampleGroup key={group.title} note={group.note} title={group.title}>
      {group.samples.map(showFaqSample)}
    </SampleGroup>
  )
}

export function MarketingFaqSectionsPreview() {
  return (
    <SampleBoard>{FAQ_SAMPLE_GROUPS.map(showFaqGroup)}</SampleBoard>
  )
}

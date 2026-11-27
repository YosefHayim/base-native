import {
  MarketingTestimonials,
  type TestimonialEntry,
  type TestimonialSectionCopy,
  type TestimonialVariant,
} from 'base-native/marketing-testimonial-sections'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/marketing-testimonial-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface TestimonialSample {
  api: string
  name: string
  span: 'full' | 'half'
  variant: TestimonialVariant
}

interface TestimonialGroup {
  note: string
  samples: readonly TestimonialSample[]
  title: string
}

const sectionCopy: TestimonialSectionCopy = {
  actionLabel: copy.actionLabel,
  eyebrow: copy.eyebrow,
  headline: copy.headline,
  logoLabel: copy.logoLabel,
  metric: copy.metric,
  metricLabel: copy.metricLabel,
  ratingLabel: copy.ratingLabel,
  supporting: copy.supporting,
  visualLabel: copy.visualLabel,
}

const people: readonly TestimonialEntry[] = [
  {
    company: copy.companyOne,
    id: 'one',
    initials: copy.initialsOne,
    name: copy.nameOne,
    quote: copy.quoteOne,
    rating: 5,
    role: copy.roleOne,
  },
  {
    company: copy.companyTwo,
    id: 'two',
    initials: copy.initialsTwo,
    name: copy.nameTwo,
    quote: copy.quoteTwo,
    rating: 5,
    role: copy.roleTwo,
  },
  {
    company: copy.companyThree,
    id: 'three',
    initials: copy.initialsThree,
    name: copy.nameThree,
    quote: copy.quoteThree,
    rating: 5,
    role: copy.roleThree,
  },
]

const centeredSamples: readonly TestimonialSample[] = [
  {
    api: copy.centered01Api,
    name: copy.centered01Name,
    span: 'full',
    variant: 'centered01',
  },
  {
    api: copy.centered02Api,
    name: copy.centered02Name,
    span: 'full',
    variant: 'centered02',
  },
  {
    api: copy.centered03Api,
    name: copy.centered03Name,
    span: 'full',
    variant: 'centered03',
  },
  {
    api: copy.additionalCentered01Api,
    name: copy.additionalCentered01Name,
    span: 'full',
    variant: 'additionalCentered01',
  },
  {
    api: copy.additionalCentered02Api,
    name: copy.additionalCentered02Name,
    span: 'full',
    variant: 'additionalCentered02',
  },
  {
    api: copy.additionalCentered03Api,
    name: copy.additionalCentered03Name,
    span: 'full',
    variant: 'additionalCentered03',
  },
]

const leftSamples: readonly TestimonialSample[] = [
  {
    api: copy.leftAlignedApi,
    name: copy.leftAlignedName,
    span: 'full',
    variant: 'leftAligned',
  },
  {
    api: copy.additionalLeftAlignedApi,
    name: copy.additionalLeftAlignedName,
    span: 'full',
    variant: 'additionalLeftAligned',
  },
]

const splitSamples: readonly TestimonialSample[] = [
  {
    api: copy.splitImage01Api,
    name: copy.splitImage01Name,
    span: 'full',
    variant: 'splitImage01',
  },
  {
    api: copy.splitImage02Api,
    name: copy.splitImage02Name,
    span: 'full',
    variant: 'splitImage02',
  },
  {
    api: copy.splitImage03Api,
    name: copy.splitImage03Name,
    span: 'full',
    variant: 'splitImage03',
  },
  {
    api: copy.abstractImageApi,
    name: copy.abstractImageName,
    span: 'full',
    variant: 'abstractImage',
  },
]

const cardSamples: readonly TestimonialSample[] = [
  {
    api: copy.glassCards01Api,
    name: copy.glassCards01Name,
    span: 'full',
    variant: 'glassCards01',
  },
  {
    api: copy.glassCards02Api,
    name: copy.glassCards02Name,
    span: 'full',
    variant: 'glassCards02',
  },
  {
    api: copy.glassCards03Api,
    name: copy.glassCards03Name,
    span: 'full',
    variant: 'glassCards03',
  },
  {
    api: copy.caseStudyCardsApi,
    name: copy.caseStudyCardsName,
    span: 'full',
    variant: 'caseStudyCards',
  },
  {
    api: copy.standardCardApi,
    name: copy.standardCardName,
    span: 'half',
    variant: 'standardCard',
  },
  {
    api: copy.splitImageCardApi,
    name: copy.splitImageCardName,
    span: 'half',
    variant: 'splitImageCard',
  },
]

const socialSamples: readonly TestimonialSample[] = [
  {
    api: copy.socialCards01Api,
    name: copy.socialCards01Name,
    span: 'full',
    variant: 'socialCards01',
  },
  {
    api: copy.socialCards02Api,
    name: copy.socialCards02Name,
    span: 'full',
    variant: 'socialCards02',
  },
  {
    api: copy.socialCards03Api,
    name: copy.socialCards03Name,
    span: 'full',
    variant: 'socialCards03',
  },
]

const brandSamples: readonly TestimonialSample[] = [
  {
    api: copy.brandedCardApi,
    name: copy.brandedCardName,
    span: 'half',
    variant: 'brandedCard',
  },
  {
    api: copy.brandedSplitImageCardApi,
    name: copy.brandedSplitImageCardName,
    span: 'half',
    variant: 'brandedSplitImageCard',
  },
  {
    api: copy.brandedSocialCards01Api,
    name: copy.brandedSocialCards01Name,
    span: 'full',
    variant: 'brandedSocialCards01',
  },
  {
    api: copy.brandedSocialCards02Api,
    name: copy.brandedSocialCards02Name,
    span: 'full',
    variant: 'brandedSocialCards02',
  },
  {
    api: copy.brandedSocialCards03Api,
    name: copy.brandedSocialCards03Name,
    span: 'full',
    variant: 'brandedSocialCards03',
  },
]

const groups: readonly TestimonialGroup[] = [
  {
    note: copy.centeredNote,
    samples: centeredSamples,
    title: copy.centeredTitle,
  },
  {
    note: copy.leftNote,
    samples: leftSamples,
    title: copy.leftTitle,
  },
  {
    note: copy.splitNote,
    samples: splitSamples,
    title: copy.splitTitle,
  },
  {
    note: copy.cardNote,
    samples: cardSamples,
    title: copy.cardTitle,
  },
  {
    note: copy.socialNote,
    samples: socialSamples,
    title: copy.socialTitle,
  },
  {
    note: copy.brandNote,
    samples: brandSamples,
    title: copy.brandTitle,
  },
]

function showSample(sample: TestimonialSample) {
  return (
    <SampleCase
      api={sample.api}
      key={sample.variant}
      name={sample.name}
      span={sample.span}
    >
      <View style={looks.fill}>
        <MarketingTestimonials
          copy={sectionCopy}
          entrance="none"
          entries={people}
          variant={sample.variant}
        />
      </View>
    </SampleCase>
  )
}

function showGroup(group: TestimonialGroup) {
  return (
    <SampleGroup key={group.title} note={group.note} title={group.title}>
      {group.samples.map(showSample)}
    </SampleGroup>
  )
}

export function MarketingTestimonialSectionsPreview() {
  return <SampleBoard>{groups.map(showGroup)}</SampleBoard>
}

const looks = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
})

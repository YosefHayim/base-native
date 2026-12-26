import {
  type HeroHeaderContent,
  type HeroHeaderFamily,
  MARKETING_HERO_HEADER_VARIANTS,
  MarketingHeroHeader,
  type MarketingHeroHeaderVariant,
  readHeroHeaderSpec,
} from 'base-native/marketing-hero-headers'
import copy from '@/copy/marketing-hero-headers.json'
import type { SampleSpan } from '@/docs/sample-case'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface HeroGroup {
  family: HeroHeaderFamily
  note: string
  title: string
}

const HERO_CONTENT: HeroHeaderContent = {
  artBody: copy.hero.artBody,
  artCaption: copy.hero.artCaption,
  artTitle: copy.hero.artTitle,
  body: copy.hero.body,
  cardTitles: copy.hero.cardTitles,
  eyebrow: copy.hero.eyebrow,
  fieldLabel: copy.hero.fieldLabel,
  fieldPlaceholder: copy.hero.fieldPlaceholder,
  metricLabels: copy.hero.metricLabels,
  metricValues: copy.hero.metricValues,
  primaryAction: copy.hero.primaryAction,
  proofLabel: copy.hero.proofLabel,
  screenNav: copy.hero.screenNav,
  secondaryAction: copy.hero.secondaryAction,
  submitLabel: copy.hero.submitLabel,
  title: copy.hero.title,
}

const HERO_GROUPS: readonly HeroGroup[] = [
  {
    family: 'splitImage',
    note: copy.splitImageNote,
    title: copy.splitImageTitle,
  },
  {
    family: 'splitForm',
    note: copy.splitFormNote,
    title: copy.splitFormTitle,
  },
  {
    family: 'abstractAngles',
    note: copy.abstractAnglesNote,
    title: copy.abstractAnglesTitle,
  },
  {
    family: 'screenMockup',
    note: copy.screenMockupNote,
    title: copy.screenMockupTitle,
  },
  {
    family: 'iphoneMockup',
    note: copy.iphoneMockupNote,
    title: copy.iphoneMockupTitle,
  },
  {
    family: 'colorCard',
    note: copy.colorCardNote,
    title: copy.colorCardTitle,
  },
  {
    family: 'cardMockup',
    note: copy.cardMockupNote,
    title: copy.cardMockupTitle,
  },
  {
    family: 'simpleText',
    note: copy.simpleTextNote,
    title: copy.simpleTextTitle,
  },
  {
    family: 'geometricShapes',
    note: copy.geometricShapesNote,
    title: copy.geometricShapesTitle,
  },
]

function pickSpan(variant: MarketingHeroHeaderVariant): SampleSpan {
  const family = readHeroHeaderSpec(variant).family
  const isWide =
    family == 'splitImage' ||
    family == 'screenMockup' ||
    family == 'cardMockup' ||
    family == 'abstractAngles' ||
    family == 'colorCard'

  if (isWide) {
    return 'full'
  }

  return 'half'
}

function readExampleContent(family: HeroHeaderFamily): HeroHeaderContent {
  const words = copy.groupWords[family]
  const content = { ...HERO_CONTENT, title: words.title, body: words.body }

  // The angled hero has its copy over the art, so the art carries no caption here.
  if (family == 'abstractAngles') {
    content.artTitle = ''
    content.artCaption = ''
  }

  return content
}

function showVariant(variant: MarketingHeroHeaderVariant) {
  const spec = readHeroHeaderSpec(variant)

  return (
    <SampleCase
      api={copy.variantApis[variant]}
      key={variant}
      name={copy.variantNames[variant]}
      span={pickSpan(variant)}
    >
      <MarketingHeroHeader
        content={readExampleContent(spec.family)}
        entrance="none"
        variant={variant}
      />
    </SampleCase>
  )
}

function showGroup(group: HeroGroup) {
  function belongsToThisGroup(variant: MarketingHeroHeaderVariant) {
    const spec = readHeroHeaderSpec(variant)

    return spec.family == group.family
  }

  const variants = MARKETING_HERO_HEADER_VARIANTS.filter(belongsToThisGroup)

  return (
    <SampleGroup key={group.family} note={group.note} title={group.title}>
      {variants.map(showVariant)}
    </SampleGroup>
  )
}

export function MarketingHeroHeadersPreview() {
  return <SampleBoard>{HERO_GROUPS.map(showGroup)}</SampleBoard>
}

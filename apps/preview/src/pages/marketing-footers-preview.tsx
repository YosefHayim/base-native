import {
  MARKETING_FOOTER_VARIANTS,
  MarketingFooter,
  type MarketingFooterLayout,
  type MarketingFooterSize,
  type MarketingFooterVariant,
  pickFooterDesign,
} from 'base-native/marketing-footers'
import copy from '@/copy/marketing-footers.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface FooterFamilyProps {
  api: string
  names: readonly string[]
  note: string
  title: string
  variants: readonly MarketingFooterLayout[]
}

function belongsToFamily(
  variant: MarketingFooterLayout,
  size: MarketingFooterSize,
  tone: MarketingFooterVariant,
): boolean {
  const design = pickFooterDesign(variant)

  return design.size == size && design.tone == tone
}

function isLargePlain(variant: MarketingFooterLayout): boolean {
  return belongsToFamily(variant, 'large', 'default')
}

function isSmallPlain(variant: MarketingFooterLayout): boolean {
  return belongsToFamily(variant, 'small', 'default')
}

function isLargeBranded(variant: MarketingFooterLayout): boolean {
  return belongsToFamily(variant, 'large', 'brand')
}

function isSmallBranded(variant: MarketingFooterLayout): boolean {
  return belongsToFamily(variant, 'small', 'brand')
}

function FooterFamily({
  api,
  names,
  note,
  title,
  variants,
}: FooterFamilyProps) {
  function showSample(sampleVariant: MarketingFooterLayout, index: number) {
    const name = names[index]

    if (name == null) {
      return null
    }

    return (
      <SampleCase api={api} key={sampleVariant} name={name} span="full">
        <MarketingFooter copy={copy} entrance="none" layout={sampleVariant} />
      </SampleCase>
    )
  }

  return (
    <SampleGroup note={note} title={title}>
      {variants.map(showSample)}
    </SampleGroup>
  )
}

export function MarketingFootersPreview() {
  return (
    <SampleBoard>
      <FooterFamily
        api={copy.largeApi}
        names={copy.names.large}
        note={copy.largeNote}
        title={copy.largeTitle}
        variants={MARKETING_FOOTER_VARIANTS.filter(isLargePlain)}
      />

      <FooterFamily
        api={copy.smallApi}
        names={copy.names.small}
        note={copy.smallNote}
        title={copy.smallTitle}
        variants={MARKETING_FOOTER_VARIANTS.filter(isSmallPlain)}
      />

      <FooterFamily
        api={copy.largeBrandedApi}
        names={copy.names.largeBranded}
        note={copy.largeBrandedNote}
        title={copy.largeBrandedTitle}
        variants={MARKETING_FOOTER_VARIANTS.filter(isLargeBranded)}
      />

      <FooterFamily
        api={copy.smallBrandedApi}
        names={copy.names.smallBranded}
        note={copy.smallBrandedNote}
        title={copy.smallBrandedTitle}
        variants={MARKETING_FOOTER_VARIANTS.filter(isSmallBranded)}
      />
    </SampleBoard>
  )
}

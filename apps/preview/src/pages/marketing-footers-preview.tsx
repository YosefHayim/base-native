import {
  MARKETING_FOOTER_VARIANTS,
  MarketingFooter,
  type MarketingFooterSize,
  type MarketingFooterTone,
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
  variants: readonly MarketingFooterVariant[]
}

function belongsToFamily(
  variant: MarketingFooterVariant,
  size: MarketingFooterSize,
  tone: MarketingFooterTone,
): boolean {
  const design = pickFooterDesign(variant)

  return design.size == size && design.tone == tone
}

function isLargePlain(variant: MarketingFooterVariant): boolean {
  return belongsToFamily(variant, 'large', 'plain')
}

function isSmallPlain(variant: MarketingFooterVariant): boolean {
  return belongsToFamily(variant, 'small', 'plain')
}

function isLargeBranded(variant: MarketingFooterVariant): boolean {
  return belongsToFamily(variant, 'large', 'branded')
}

function isSmallBranded(variant: MarketingFooterVariant): boolean {
  return belongsToFamily(variant, 'small', 'branded')
}

function FooterFamily({
  api,
  names,
  note,
  title,
  variants,
}: FooterFamilyProps) {
  function showSample(sampleVariant: MarketingFooterVariant, index: number) {
    const name = names[index]

    if (name == null) {
      return null
    }

    return (
      <SampleCase api={api} key={sampleVariant} name={name} span="full">
        <MarketingFooter copy={copy} entrance="none" variant={sampleVariant} />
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

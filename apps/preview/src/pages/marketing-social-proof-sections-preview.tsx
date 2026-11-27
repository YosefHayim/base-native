import {
  MarketingSocialProofSections,
  type SocialProofAppearance,
  type SocialProofVariant,
} from 'base-native/marketing-social-proof-sections'
import copy from '@/copy/marketing-social-proof-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface ProofContent {
  eyebrow: string
  supporting: string
  title: string
}

interface ProofCase {
  api: string
  name: string
  variant: SocialProofVariant
}

function showProofCases(
  cases: readonly ProofCase[],
  content: ProofContent,
  appearance: SocialProofAppearance,
) {
  return cases.map(function showProofCase(item) {
    return (
      <SampleCase
        api={item.api}
        key={item.name}
        name={item.name}
        span="full"
      >
        <MarketingSocialProofSections
          appearance={appearance}
          eyebrow={content.eyebrow}
          logos={copy.logos}
          mentions={copy.mentions}
          quote={copy.featuredQuote}
          quotes={copy.quotes}
          supporting={content.supporting}
          title={content.title}
          variant={item.variant}
        />
      </SampleCase>
    )
  })
}

export function MarketingSocialProofSectionsPreview() {
  const standardContent: ProofContent = {
    eyebrow: copy.eyebrow,
    supporting: copy.supporting,
    title: copy.sectionTitle,
  }
  const brandContent: ProofContent = {
    eyebrow: copy.brandEyebrow,
    supporting: copy.brandSupporting,
    title: copy.brandSectionTitle,
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.standardNote} title={copy.standardTitle}>
        {showProofCases(standardCases, standardContent, 'default')}
      </SampleGroup>

      <SampleGroup note={copy.brandNote} title={copy.brandTitle}>
        {showProofCases(brandCases, brandContent, 'brand')}
      </SampleGroup>
    </SampleBoard>
  )
}

const standardCases: readonly ProofCase[] = [
  { api: copy.logosApi, name: copy.logosCase, variant: 'fullWidthLogos' },
  { api: copy.dualApi, name: copy.dualCase, variant: 'fullWidthDual' },
  { api: copy.maskedApi, name: copy.maskedCase, variant: 'fullWidthMasked' },
  { api: copy.singleApi, name: copy.singleCase, variant: 'singleCard' },
  { api: copy.pressApi, name: copy.pressCase, variant: 'pressMentions' },
  { api: copy.cardsApi, name: copy.cardsCase, variant: 'multipleCards' },
]

const brandCases: readonly ProofCase[] = [
  {
    api: copy.logosBrandApi,
    name: copy.logosBrandCase,
    variant: 'fullWidthLogos',
  },
  {
    api: copy.dualBrandApi,
    name: copy.dualBrandCase,
    variant: 'fullWidthDual',
  },
  {
    api: copy.maskedBrandApi,
    name: copy.maskedBrandCase,
    variant: 'fullWidthMasked',
  },
  {
    api: copy.singleBrandApi,
    name: copy.singleBrandCase,
    variant: 'singleCard',
  },
  {
    api: copy.pressBrandApi,
    name: copy.pressBrandCase,
    variant: 'pressMentions',
  },
  {
    api: copy.cardsBrandApi,
    name: copy.cardsBrandCase,
    variant: 'multipleCards',
  },
]

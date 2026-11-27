import {
  MarketingFaqPage,
  type MarketingFaqPageVariant,
} from 'base-native/marketing-faq-pages'

import copy from '@/copy/marketing-faq-pages.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface FaqVariantSample {
  id: MarketingFaqPageVariant
  name: string
  note: string
  api: string
}

const variants = [
  { id: 'centeredAccordion', ...copy.samples.centeredAccordion },
  { id: 'splitSidebar', ...copy.samples.splitSidebar },
  { id: 'searchableHelp', ...copy.samples.searchableHelp },
  { id: 'categoryTabs', ...copy.samples.categoryTabs },
  { id: 'cardGrid', ...copy.samples.cardGrid },
  { id: 'answerList', ...copy.samples.answerList },
  { id: 'brandCentered', ...copy.samples.brandCentered },
  { id: 'brandSplit', ...copy.samples.brandSplit },
  { id: 'contactDesk', ...copy.samples.contactDesk },
  { id: 'quickGuide', ...copy.samples.quickGuide },
] as const satisfies readonly FaqVariantSample[]

function showVariant(variant: FaqVariantSample) {
  return (
    <SampleCase
      key={variant.id}
      name={variant.name}
      api={variant.api}
      span="full"
    >
      <MarketingFaqPage copy={copy} page={variant.id} entrance="none" />
    </SampleCase>
  )
}

export function MarketingFaqPagesPreview() {
  return (
    <SampleBoard>
      <SampleGroup title={copy.previewTitle} note={copy.previewNote}>
        {variants.map(showVariant)}
      </SampleGroup>
    </SampleBoard>
  )
}

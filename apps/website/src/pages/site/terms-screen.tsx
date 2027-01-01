import {
  buyingLinks,
  olderTermsLinks,
  websiteLinks,
} from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { LegalPage } from '@/legal/page'
import { LegalPoints } from '@/legal/points'
import { LegalSection } from '@/legal/section'
import { Seller } from '@/legal/seller'

import { isOnSale } from '@/sale/checkout-link'
import { readTermsCopy } from '@/sale/legal-copy'

const copy = readTermsCopy(isOnSale)

export function TermsScreen() {
  const { seller, website, buying, problems, law, changes } = copy

  return (
    <LegalPage copy={copy}>
      <LegalSection line={seller.line} title={seller.title}>
        <Seller />
      </LegalSection>

      <LegalSection line={website.line} title={website.title}>
        <LegalPoints points={website.points} />
        <LegalLinks links={websiteLinks} />
      </LegalSection>

      <LegalSection line={buying.line} title={buying.title}>
        <LegalPoints points={buying.points} />
        <LegalLinks links={buyingLinks} />
      </LegalSection>

      <LegalSection line={problems.line} title={problems.title}>
        <LegalPoints points={problems.points} />
      </LegalSection>

      <LegalSection line={law.line} title={law.title}>
        <LegalPoints points={law.points} />
      </LegalSection>

      <LegalSection line={changes.line} title={changes.title}>
        <LegalLinks links={olderTermsLinks} />
      </LegalSection>
    </LegalPage>
  )
}

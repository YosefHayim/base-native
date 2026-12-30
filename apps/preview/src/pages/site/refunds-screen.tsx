import { afterRefundDaysLinks, emailLink } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { LegalPage } from '@/legal/page'
import { LegalPoints } from '@/legal/points'
import { LegalSection } from '@/legal/section'
import { Seller } from '@/legal/seller'

import { isOnSale } from '@/sale/checkout-link'
import { readRefundsCopy } from '@/sale/legal-copy'

const copy = readRefundsCopy(isOnSale)

export function RefundsScreen() {
  const { steps, days, later, law, seller } = copy

  return (
    <LegalPage copy={copy}>
      <LegalSection line={steps.line} title={steps.title}>
        <LegalPoints points={steps.points} />
        <LegalLinks links={[emailLink]} />
      </LegalSection>

      <LegalSection line={days.line} title={days.title}>
        <LegalPoints points={days.points} />
      </LegalSection>

      <LegalSection line={later.line} title={later.title}>
        <LegalPoints points={later.points} />
        <LegalLinks links={afterRefundDaysLinks} />
      </LegalSection>

      <LegalSection line={law.line} title={law.title}>
        <LegalPoints points={law.points} />
      </LegalSection>

      <LegalSection line={seller.line} title={seller.title}>
        <Seller />
      </LegalSection>
    </LegalPage>
  )
}

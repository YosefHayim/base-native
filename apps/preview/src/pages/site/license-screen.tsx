import {
  bookingLicenseLinks,
  componentLicenseLinks,
} from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { LegalPage } from '@/legal/page'
import { LegalPoints } from '@/legal/points'
import { LegalSection } from '@/legal/section'
import { Seller } from '@/legal/seller'
import { UsesTable } from '@/legal/uses-table'

import { isOnSale } from '@/sale/checkout-link'
import { readLicenseCopy } from '@/sale/legal-copy'

const copy = readLicenseCopy(isOnSale)

export function LicenseScreen() {
  const { uses, components, booking, assistants, seller } = copy

  return (
    <LegalPage copy={copy}>
      <LegalSection line={uses.line} title={uses.title}>
        <UsesTable />
      </LegalSection>

      <LegalSection line={components.line} title={components.title}>
        <LegalPoints points={components.points} />
        <LegalLinks links={componentLicenseLinks} />
      </LegalSection>

      <LegalSection line={booking.line} title={booking.title}>
        <LegalPoints points={booking.points} />
        <LegalLinks links={bookingLicenseLinks} />
      </LegalSection>

      <LegalSection line={assistants.line} title={assistants.title}>
        <LegalPoints points={assistants.points} />
      </LegalSection>

      <LegalSection line={seller.line} title={seller.title}>
        <Seller />
      </LegalSection>
    </LegalPage>
  )
}

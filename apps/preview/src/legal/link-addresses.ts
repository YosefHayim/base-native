import { githubUrl } from '@/docs/shell/docs-urls'

import { legalFacts } from './facts'
import type { LegalLink } from './links'

export const emailLink: LegalLink = {
  label: legalFacts.email,
  href: `mailto:${legalFacts.email}`,
}

const termsLink: LegalLink = { label: 'Terms', href: '/terms' }
const licenseLink: LegalLink = { label: 'License', href: '/license' }
const refundsLink: LegalLink = { label: 'Refunds', href: '/refunds' }
const privacyLink: LegalLink = { label: 'Privacy', href: '/privacy' }

const polarTermsLink: LegalLink = {
  label: 'Polar’s buyer terms',
  href: 'https://polar.sh/legal/checkout-buyer-terms',
}

export const websiteLinks: readonly LegalLink[] = [licenseLink]

export const buyingLinks: readonly LegalLink[] = [
  licenseLink,
  refundsLink,
  polarTermsLink,
]

export const waitingListLinks: readonly LegalLink[] = [privacyLink]

export const beforeBuyingLinks: readonly LegalLink[] = [
  privacyLink,
  refundsLink,
  termsLink,
  licenseLink,
]

export const olderTermsLinks: readonly LegalLink[] = [
  {
    label: 'Older versions',
    href: `${githubUrl}/commits/main/apps/preview/src/copy/terms.json`,
  },
]

export const componentLicenseLinks: readonly LegalLink[] = [
  {
    label: 'The MIT license of Touchmade',
    href: `${githubUrl}/blob/main/LICENSE`,
  },
  {
    label: 'Licenses of parts made by others',
    href: `${githubUrl}/tree/main/packages/ui/licenses`,
  },
]

export const bookingLicenseLinks: readonly LegalLink[] = [
  termsLink,
  refundsLink,
]

export const afterRefundDaysLinks: readonly LegalLink[] = [
  termsLink,
  polarTermsLink,
]

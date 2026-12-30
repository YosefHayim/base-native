import { writePageMetadata } from '@/docs/shell/page-metadata'
import { writeFacts } from '@/legal/facts'
import { LicenseScreen } from '@/pages/site/license-screen'

import { isOnSale } from '@/sale/checkout-link'
import { readLicenseCopy } from '@/sale/legal-copy'

const copy = readLicenseCopy(isOnSale)

export function generateMetadata() {
  return writePageMetadata({
    title: copy.title,
    description: writeFacts(copy.searchDescription),
    path: '/license',
  })
}

export default function LicenseRoute() {
  return <LicenseScreen />
}

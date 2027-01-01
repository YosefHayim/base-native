import { writePageMetadata } from '@/docs/shell/page-metadata'
import { writeFacts } from '@/legal/facts'
import { TermsScreen } from '@/pages/site/terms-screen'

import { isOnSale } from '@/sale/checkout-link'
import { readTermsCopy } from '@/sale/legal-copy'

const copy = readTermsCopy(isOnSale)

export function generateMetadata() {
  return writePageMetadata({
    title: copy.title,
    description: writeFacts(copy.searchDescription),
    path: '/terms',
  })
}

export default function TermsRoute() {
  return <TermsScreen />
}

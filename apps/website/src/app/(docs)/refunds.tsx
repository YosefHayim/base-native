import { writePageMetadata } from '@/docs/shell/page-metadata'
import { writeFacts } from '@/legal/facts'
import { RefundsScreen } from '@/pages/site/refunds-screen'

import { isOnSale } from '@/sale/checkout-link'
import { readRefundsCopy } from '@/sale/legal-copy'

const copy = readRefundsCopy(isOnSale)

export function generateMetadata() {
  return writePageMetadata({
    title: copy.title,
    description: writeFacts(copy.searchDescription),
    path: '/refunds',
  })
}

export default function RefundsRoute() {
  return <RefundsScreen />
}

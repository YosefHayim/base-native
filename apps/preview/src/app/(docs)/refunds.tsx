import copy from '@/copy/refunds.json'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { writeFacts } from '@/legal/facts'
import { RefundsScreen } from '@/pages/site/refunds-screen'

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

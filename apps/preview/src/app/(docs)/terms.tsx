import copy from '@/copy/terms.json'
import { writePageMetadata } from '@/docs/page-metadata'
import { writeFacts } from '@/legal/facts'
import { TermsScreen } from '@/pages/terms-screen'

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

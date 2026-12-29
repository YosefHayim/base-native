import copy from '@/copy/terms.json'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { writeFacts } from '@/legal/facts'
import { TermsScreen } from '@/pages/site/terms-screen'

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

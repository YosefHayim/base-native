import copy from '@/copy/list-footer.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ListFooterPage } from '@/pages/list-footer-page'

export function generateMetadata() {
  return writeControlMetadata(
    'List footer',
    '/components/list-footer',
    copy.description,
  )
}

export default function ListFooterRoute() {
  return <ListFooterPage />
}

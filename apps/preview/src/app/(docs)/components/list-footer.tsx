import { writeControlMetadata } from '@/docs/page-metadata'
import { ListFooterPage } from '@/pages/list-footer-page'

export function generateMetadata() {
  return writeControlMetadata('List footer', '/components/list-footer')
}

export default function ListFooterRoute() {
  return <ListFooterPage />
}

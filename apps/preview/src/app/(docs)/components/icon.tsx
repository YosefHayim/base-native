import { writeControlMetadata } from '@/docs/page-metadata'
import { IconPage } from '@/pages/icon-page'

export function generateMetadata() {
  return writeControlMetadata('Icon')
}

export default function IconRoute() {
  return <IconPage />
}

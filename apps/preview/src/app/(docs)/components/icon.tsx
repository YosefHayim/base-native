import copy from '@/copy/icon.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { IconPage } from '@/pages/icon-page'

export function generateMetadata() {
  return writeControlMetadata('Icon', '/components/icon', copy.description)
}

export default function IconRoute() {
  return <IconPage />
}

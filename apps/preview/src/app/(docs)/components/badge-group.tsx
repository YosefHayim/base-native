import copy from '@/copy/badge-group.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { BadgeGroupPage } from '@/pages/badge-group-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Badge group',
    '/components/badge-group',
    copy.description,
  )
}

export default function BadgeGroupRoute() {
  return <BadgeGroupPage />
}

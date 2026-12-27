import { writeControlMetadata } from '@/docs/page-metadata'
import { BadgeGroupPage } from '@/pages/badge-group-page'

export function generateMetadata() {
  return writeControlMetadata('Badge group', '/components/badge-group')
}

export default function BadgeGroupRoute() {
  return <BadgeGroupPage />
}

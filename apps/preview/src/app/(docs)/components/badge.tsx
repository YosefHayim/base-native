import copy from '@/copy/badge.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { BadgePage } from '@/pages/badge-page'

export function generateMetadata() {
  return writeControlMetadata('Badge', '/components/badge', copy.description)
}

export default function BadgeRoute() {
  return <BadgePage />
}

import copy from '@/copy/chip-group.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ChipGroupPage } from '@/pages/chip-group-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Chip group',
    '/components/chip-group',
    copy.description,
  )
}

export default function ChipGroupRoute() {
  return <ChipGroupPage />
}

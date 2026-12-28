import copy from '@/copy/entrance.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { EntrancePage } from '@/pages/entrance-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Entrance',
    '/components/entrance',
    copy.description,
  )
}

export default function EntranceRoute() {
  return <EntrancePage />
}

import { writeControlMetadata } from '@/docs/page-metadata'
import { EntrancePage } from '@/pages/entrance-page'

export function generateMetadata() {
  return writeControlMetadata('Entrance', '/components/entrance')
}

export default function EntranceRoute() {
  return <EntrancePage />
}

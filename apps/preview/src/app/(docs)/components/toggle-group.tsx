import copy from '@/copy/toggle-group.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ToggleGroupPage } from '@/pages/toggle-group-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Toggle group',
    '/components/toggle-group',
    copy.description,
  )
}

export default function ToggleGroupRoute() {
  return <ToggleGroupPage />
}

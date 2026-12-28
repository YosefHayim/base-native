import copy from '@/copy/toggle.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TogglePage } from '@/pages/toggle-page'

export function generateMetadata() {
  return writeControlMetadata('Toggle', '/components/toggle', copy.description)
}

export default function ToggleRoute() {
  return <TogglePage />
}

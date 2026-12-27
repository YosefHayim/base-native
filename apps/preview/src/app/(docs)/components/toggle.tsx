import { writeControlMetadata } from '@/docs/page-metadata'
import { TogglePage } from '@/pages/toggle-page'

export function generateMetadata() {
  return writeControlMetadata('Toggle', '/components/toggle')
}

export default function ToggleRoute() {
  return <TogglePage />
}

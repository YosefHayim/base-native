import { writeControlMetadata } from '@/docs/page-metadata'
import { TogglePage } from '@/pages/toggle-page'

export function generateMetadata() {
  return writeControlMetadata('Toggle')
}

export default function ToggleRoute() {
  return <TogglePage />
}

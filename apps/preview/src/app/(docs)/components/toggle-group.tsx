import { writeControlMetadata } from '@/docs/page-metadata'
import { ToggleGroupPage } from '@/pages/toggle-group-page'

export function generateMetadata() {
  return writeControlMetadata('Toggle group')
}

export default function ToggleGroupRoute() {
  return <ToggleGroupPage />
}

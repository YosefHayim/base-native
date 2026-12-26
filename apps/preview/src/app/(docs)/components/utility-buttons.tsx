import { writeControlMetadata } from '@/docs/page-metadata'
import { UtilityButtonsPage } from '@/pages/utility-buttons-page'

export function generateMetadata() {
  return writeControlMetadata('Utility buttons')
}

export default function UtilityButtonsRoute() {
  return <UtilityButtonsPage />
}

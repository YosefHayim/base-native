import copy from '@/copy/utility-buttons.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { UtilityButtonsPage } from '@/pages/utility-buttons-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Utility buttons',
    '/components/utility-buttons',
    copy.description,
  )
}

export default function UtilityButtonsRoute() {
  return <UtilityButtonsPage />
}

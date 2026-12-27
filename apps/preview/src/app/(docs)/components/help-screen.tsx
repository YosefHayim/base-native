import { writeControlMetadata } from '@/docs/page-metadata'
import { HelpScreenPage } from '@/pages/help-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Help screen')
}

export default function HelpScreenRoute() {
  return <HelpScreenPage />
}

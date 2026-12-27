import { writeControlMetadata } from '@/docs/page-metadata'
import { LegalScreenPage } from '@/pages/legal-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Legal screen', '/components/legal-screen')
}

export default function LegalScreenRoute() {
  return <LegalScreenPage />
}

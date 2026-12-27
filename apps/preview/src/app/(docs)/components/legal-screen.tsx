import { writeControlMetadata } from '@/docs/page-metadata'
import { LegalScreenPage } from '@/pages/legal-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Legal screen')
}

export default function LegalScreenRoute() {
  return <LegalScreenPage />
}

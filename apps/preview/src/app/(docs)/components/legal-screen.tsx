import copy from '@/copy/legal-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { LegalScreenPage } from '@/pages/legal-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Legal screen',
    '/components/legal-screen',
    copy.description,
  )
}

export default function LegalScreenRoute() {
  return <LegalScreenPage />
}

import { writeControlMetadata } from '@/docs/page-metadata'
import { PrivacyChoicesScreenPage } from '@/pages/privacy-choices-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Privacy choices screen',
    '/components/privacy-choices-screen',
  )
}

export default function PrivacyChoicesScreenRoute() {
  return <PrivacyChoicesScreenPage />
}

import copy from '@/copy/privacy-choices-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PrivacyChoicesScreenPage } from '@/pages/privacy-choices-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Privacy choices screen',
    '/components/privacy-choices-screen',
    copy.description,
  )
}

export default function PrivacyChoicesScreenRoute() {
  return <PrivacyChoicesScreenPage />
}

import { writeControlMetadata } from '@/docs/page-metadata'
import { CheckEmailScreenPage } from '@/pages/check-email-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Check email screen',
    '/components/check-email-screen',
  )
}

export default function CheckEmailScreenRoute() {
  return <CheckEmailScreenPage />
}

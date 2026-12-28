import copy from '@/copy/check-email-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CheckEmailScreenPage } from '@/pages/check-email-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Check email screen',
    '/components/check-email-screen',
    copy.description,
  )
}

export default function CheckEmailScreenRoute() {
  return <CheckEmailScreenPage />
}

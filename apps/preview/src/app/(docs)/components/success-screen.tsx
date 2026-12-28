import copy from '@/copy/success-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SuccessScreenPage } from '@/pages/success-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Success screen',
    '/components/success-screen',
    copy.description,
  )
}

export default function SuccessScreenRoute() {
  return <SuccessScreenPage />
}

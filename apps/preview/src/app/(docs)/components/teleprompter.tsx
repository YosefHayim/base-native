import copy from '@/copy/teleprompter.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TeleprompterPage } from '@/pages/teleprompter-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Teleprompter',
    '/components/teleprompter',
    copy.description,
  )
}

export default function TeleprompterRoute() {
  return <TeleprompterPage />
}

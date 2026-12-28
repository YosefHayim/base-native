import copy from '@/copy/help-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { HelpScreenPage } from '@/pages/help-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Help screen',
    '/components/help-screen',
    copy.description,
  )
}

export default function HelpScreenRoute() {
  return <HelpScreenPage />
}

import copy from '@/copy/ask-permission-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { AskPermissionScreenPage } from '@/pages/ask-permission-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Ask permission screen',
    '/components/ask-permission-screen',
    copy.description,
  )
}

export default function AskPermissionScreenRoute() {
  return <AskPermissionScreenPage />
}

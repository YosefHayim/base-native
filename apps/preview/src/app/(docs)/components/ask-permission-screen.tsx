import { writeControlMetadata } from '@/docs/page-metadata'
import { AskPermissionScreenPage } from '@/pages/ask-permission-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Ask permission screen',
    '/components/ask-permission-screen',
  )
}

export default function AskPermissionScreenRoute() {
  return <AskPermissionScreenPage />
}

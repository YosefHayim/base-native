import copy from '@/copy/unlock-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { UnlockScreenPage } from '@/pages/unlock-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Unlock screen',
    '/components/unlock-screen',
    copy.description,
  )
}

export default function UnlockScreenRoute() {
  return <UnlockScreenPage />
}

import { writeControlMetadata } from '@/docs/page-metadata'
import { UnlockScreenPage } from '@/pages/unlock-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Unlock screen')
}

export default function UnlockScreenRoute() {
  return <UnlockScreenPage />
}

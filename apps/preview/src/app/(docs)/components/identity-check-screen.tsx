import copy from '@/copy/identity-check-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { IdentityCheckScreenPage } from '@/pages/identity-check-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Identity check screen',
    '/components/identity-check-screen',
    copy.description,
  )
}

export default function IdentityCheckScreenRoute() {
  return <IdentityCheckScreenPage />
}

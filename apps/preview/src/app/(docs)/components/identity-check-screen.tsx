import { writeControlMetadata } from '@/docs/page-metadata'
import { IdentityCheckScreenPage } from '@/pages/identity-check-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Identity check screen')
}

export default function IdentityCheckScreenRoute() {
  return <IdentityCheckScreenPage />
}

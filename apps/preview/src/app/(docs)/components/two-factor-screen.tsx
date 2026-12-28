import { writeControlMetadata } from '@/docs/page-metadata'
import { TwoFactorScreenPage } from '@/pages/two-factor-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Two-factor screen',
    '/components/two-factor-screen',
  )
}

export default function TwoFactorScreenRoute() {
  return <TwoFactorScreenPage />
}

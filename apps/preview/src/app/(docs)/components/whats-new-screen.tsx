import { writeControlMetadata } from '@/docs/page-metadata'
import { WhatsNewScreenPage } from '@/pages/whats-new-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    "What's new screen",
    '/components/whats-new-screen',
  )
}

export default function WhatsNewScreenRoute() {
  return <WhatsNewScreenPage />
}

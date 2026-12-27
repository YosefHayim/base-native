import { writeControlMetadata } from '@/docs/page-metadata'
import { IncomingCallScreenPage } from '@/pages/incoming-call-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Incoming call screen',
    '/components/incoming-call-screen',
  )
}

export default function IncomingCallScreenRoute() {
  return <IncomingCallScreenPage />
}

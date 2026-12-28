import copy from '@/copy/incoming-call-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { IncomingCallScreenPage } from '@/pages/incoming-call-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Incoming call screen',
    '/components/incoming-call-screen',
    copy.description,
  )
}

export default function IncomingCallScreenRoute() {
  return <IncomingCallScreenPage />
}

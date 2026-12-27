import { writeControlMetadata } from '@/docs/page-metadata'
import { CallScreenPage } from '@/pages/call-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Call screen', '/components/call-screen')
}

export default function CallScreenRoute() {
  return <CallScreenPage />
}

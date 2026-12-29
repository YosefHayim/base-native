import copy from '@/copy/waiting-shutter.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { WaitingShutterPage } from '@/pages/waiting-shutter-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Waiting shutter',
    '/components/waiting-shutter',
    copy.description,
  )
}

export default function WaitingShutterRoute() {
  return <WaitingShutterPage />
}

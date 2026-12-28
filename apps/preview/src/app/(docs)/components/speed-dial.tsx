import copy from '@/copy/speed-dial.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SpeedDialPage } from '@/pages/speed-dial-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Speed dial',
    '/components/speed-dial',
    copy.description,
  )
}

export default function SpeedDialRoute() {
  return <SpeedDialPage />
}

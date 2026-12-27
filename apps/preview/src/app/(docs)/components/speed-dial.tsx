import { writeControlMetadata } from '@/docs/page-metadata'
import { SpeedDialPage } from '@/pages/speed-dial-page'

export function generateMetadata() {
  return writeControlMetadata('Speed dial', '/components/speed-dial')
}

export default function SpeedDialRoute() {
  return <SpeedDialPage />
}

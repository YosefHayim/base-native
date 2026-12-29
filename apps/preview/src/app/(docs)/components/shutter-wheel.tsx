import copy from '@/copy/shutter-wheel.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ShutterWheelPage } from '@/pages/shutter-wheel-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Shutter wheel',
    '/components/shutter-wheel',
    copy.description,
  )
}

export default function ShutterWheelRoute() {
  return <ShutterWheelPage />
}

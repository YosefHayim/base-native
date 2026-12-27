import { writeControlMetadata } from '@/docs/page-metadata'
import { CameraCapturePage } from '@/pages/camera-capture-page'

export function generateMetadata() {
  return writeControlMetadata('Camera capture', '/components/camera-capture')
}

export default function CameraCaptureRoute() {
  return <CameraCapturePage />
}

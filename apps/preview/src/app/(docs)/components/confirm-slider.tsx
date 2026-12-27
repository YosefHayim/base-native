import { writeControlMetadata } from '@/docs/page-metadata'
import { ConfirmSliderPage } from '@/pages/confirm-slider-page'

export function generateMetadata() {
  return writeControlMetadata('Confirm slider', '/components/confirm-slider')
}

export default function ConfirmSliderRoute() {
  return <ConfirmSliderPage />
}

import { writeControlMetadata } from '@/docs/page-metadata'
import { ConfirmSliderPage } from '@/pages/confirm-slider-page'

export function generateMetadata() {
  return writeControlMetadata('Confirm slider')
}

export default function ConfirmSliderRoute() {
  return <ConfirmSliderPage />
}

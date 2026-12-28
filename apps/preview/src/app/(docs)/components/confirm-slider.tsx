import copy from '@/copy/confirm-slider.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ConfirmSliderPage } from '@/pages/confirm-slider-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Confirm slider',
    '/components/confirm-slider',
    copy.description,
  )
}

export default function ConfirmSliderRoute() {
  return <ConfirmSliderPage />
}

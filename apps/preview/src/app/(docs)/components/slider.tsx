import copy from '@/copy/slider.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SliderPage } from '@/pages/slider-page'

export function generateMetadata() {
  return writeControlMetadata('Slider', '/components/slider', copy.description)
}

export default function SliderRoute() {
  return <SliderPage />
}

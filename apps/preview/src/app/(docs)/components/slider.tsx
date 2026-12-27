import { writeControlMetadata } from '@/docs/page-metadata'
import { SliderPage } from '@/pages/slider-page'

export function generateMetadata() {
  return writeControlMetadata('Slider', '/components/slider')
}

export default function SliderRoute() {
  return <SliderPage />
}

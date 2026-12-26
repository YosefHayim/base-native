import { writeControlMetadata } from '@/docs/page-metadata'
import { SliderPage } from '@/pages/slider-page'

export function generateMetadata() {
  return writeControlMetadata('Slider')
}

export default function SliderRoute() {
  return <SliderPage />
}

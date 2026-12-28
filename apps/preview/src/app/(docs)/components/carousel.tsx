import copy from '@/copy/carousel.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CarouselPage } from '@/pages/carousel-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Carousel',
    '/components/carousel',
    copy.description,
  )
}

export default function CarouselRoute() {
  return <CarouselPage />
}

import { writeControlMetadata } from '@/docs/page-metadata'
import { CarouselPage } from '@/pages/carousel-page'

export function generateMetadata() {
  return writeControlMetadata('Carousel')
}

export default function CarouselRoute() {
  return <CarouselPage />
}

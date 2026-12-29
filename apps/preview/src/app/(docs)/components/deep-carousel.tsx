import copy from '@/copy/deep-carousel.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DeepCarouselPage } from '@/pages/deep-carousel-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Deep carousel',
    '/components/deep-carousel',
    copy.description,
  )
}

export default function DeepCarouselRoute() {
  return <DeepCarouselPage />
}

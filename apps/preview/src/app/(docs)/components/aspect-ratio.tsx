import { writeControlMetadata } from '@/docs/page-metadata'
import { AspectRatioPage } from '@/pages/aspect-ratio-page'

export function generateMetadata() {
  return writeControlMetadata('Aspect ratio', '/components/aspect-ratio')
}

export default function AspectRatioRoute() {
  return <AspectRatioPage />
}

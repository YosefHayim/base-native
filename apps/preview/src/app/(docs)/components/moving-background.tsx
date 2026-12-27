import { writeControlMetadata } from '@/docs/page-metadata'
import { MovingBackgroundPage } from '@/pages/moving-background-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Moving background',
    '/components/moving-background',
  )
}

export default function MovingBackgroundRoute() {
  return <MovingBackgroundPage />
}

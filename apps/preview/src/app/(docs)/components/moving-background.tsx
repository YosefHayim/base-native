import copy from '@/copy/moving-background.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MovingBackgroundPage } from '@/pages/moving-background-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Moving background',
    '/components/moving-background',
    copy.description,
  )
}

export default function MovingBackgroundRoute() {
  return <MovingBackgroundPage />
}

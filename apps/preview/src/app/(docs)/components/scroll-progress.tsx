import { writeControlMetadata } from '@/docs/page-metadata'
import { ScrollProgressPage } from '@/pages/scroll-progress-page'

export function generateMetadata() {
  return writeControlMetadata('Scroll progress', '/components/scroll-progress')
}

export default function ScrollProgressRoute() {
  return <ScrollProgressPage />
}

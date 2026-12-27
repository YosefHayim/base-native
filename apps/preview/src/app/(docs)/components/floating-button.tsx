import { writeControlMetadata } from '@/docs/page-metadata'
import { FloatingButtonPage } from '@/pages/floating-button-page'

export function generateMetadata() {
  return writeControlMetadata('Floating button', '/components/floating-button')
}

export default function FloatingButtonRoute() {
  return <FloatingButtonPage />
}

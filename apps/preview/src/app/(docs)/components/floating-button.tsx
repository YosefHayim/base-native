import copy from '@/copy/floating-button.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FloatingButtonPage } from '@/pages/floating-button-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Floating button',
    '/components/floating-button',
    copy.description,
  )
}

export default function FloatingButtonRoute() {
  return <FloatingButtonPage />
}

import { writeControlMetadata } from '@/docs/page-metadata'
import { FloatingToolbarPage } from '@/pages/floating-toolbar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Floating toolbar',
    '/components/floating-toolbar',
  )
}

export default function FloatingToolbarRoute() {
  return <FloatingToolbarPage />
}

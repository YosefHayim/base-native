import copy from '@/copy/floating-toolbar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FloatingToolbarPage } from '@/pages/floating-toolbar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Floating toolbar',
    '/components/floating-toolbar',
    copy.description,
  )
}

export default function FloatingToolbarRoute() {
  return <FloatingToolbarPage />
}

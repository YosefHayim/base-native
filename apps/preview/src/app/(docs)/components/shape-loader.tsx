import copy from '@/copy/shape-loader.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ShapeLoaderPage } from '@/pages/shape-loader-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Shape loader',
    '/components/shape-loader',
    copy.description,
  )
}

export default function ShapeLoaderRoute() {
  return <ShapeLoaderPage />
}

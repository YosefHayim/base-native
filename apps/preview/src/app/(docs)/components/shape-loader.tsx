import { writeControlMetadata } from '@/docs/page-metadata'
import { ShapeLoaderPage } from '@/pages/shape-loader-page'

export function generateMetadata() {
  return writeControlMetadata('Shape loader', '/components/shape-loader')
}

export default function ShapeLoaderRoute() {
  return <ShapeLoaderPage />
}

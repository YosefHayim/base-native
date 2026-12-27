import { writeControlMetadata } from '@/docs/page-metadata'
import { ParallaxHeaderPage } from '@/pages/parallax-header-page'

export function generateMetadata() {
  return writeControlMetadata('Parallax header', '/components/parallax-header')
}

export default function ParallaxHeaderRoute() {
  return <ParallaxHeaderPage />
}

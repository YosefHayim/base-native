import { writeControlMetadata } from '@/docs/page-metadata'
import { ParallaxHeaderPage } from '@/pages/parallax-header-page'

export function generateMetadata() {
  return writeControlMetadata('Parallax header')
}

export default function ParallaxHeaderRoute() {
  return <ParallaxHeaderPage />
}

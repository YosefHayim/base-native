import { writeControlMetadata } from '@/docs/page-metadata'
import { SunPathPage } from '@/pages/sun-path-page'

export function generateMetadata() {
  return writeControlMetadata('Sun path', '/components/sun-path')
}

export default function SunPathRoute() {
  return <SunPathPage />
}

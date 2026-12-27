import { writeControlMetadata } from '@/docs/page-metadata'
import { GlassPage } from '@/pages/glass-page'

export function generateMetadata() {
  return writeControlMetadata('Glass', '/components/glass')
}

export default function GlassRoute() {
  return <GlassPage />
}

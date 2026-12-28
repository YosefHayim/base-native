import copy from '@/copy/glass.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { GlassPage } from '@/pages/glass-page'

export function generateMetadata() {
  return writeControlMetadata('Glass', '/components/glass', copy.description)
}

export default function GlassRoute() {
  return <GlassPage />
}

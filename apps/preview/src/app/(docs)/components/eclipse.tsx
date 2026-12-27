import { writeControlMetadata } from '@/docs/page-metadata'
import { EclipsePage } from '@/pages/eclipse-page'

export function generateMetadata() {
  return writeControlMetadata('Eclipse', '/components/eclipse')
}

export default function EclipseRoute() {
  return <EclipsePage />
}

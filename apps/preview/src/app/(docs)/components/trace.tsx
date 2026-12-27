import { writeControlMetadata } from '@/docs/page-metadata'
import { TracePage } from '@/pages/trace-page'

export function generateMetadata() {
  return writeControlMetadata('Trace', '/components/trace')
}

export default function TraceRoute() {
  return <TracePage />
}

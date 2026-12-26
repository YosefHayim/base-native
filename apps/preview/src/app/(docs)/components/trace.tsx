import { writeControlMetadata } from '@/docs/page-metadata'
import { TracePage } from '@/pages/trace-page'

export function generateMetadata() {
  return writeControlMetadata('Trace')
}

export default function TraceRoute() {
  return <TracePage />
}

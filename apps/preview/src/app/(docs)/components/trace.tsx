import copy from '@/copy/trace.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TracePage } from '@/pages/trace-page'

export function generateMetadata() {
  return writeControlMetadata('Trace', '/components/trace', copy.description)
}

export default function TraceRoute() {
  return <TracePage />
}

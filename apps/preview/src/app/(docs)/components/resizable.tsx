import { writeControlMetadata } from '@/docs/page-metadata'
import { ResizablePage } from '@/pages/resizable-page'

export function generateMetadata() {
  return writeControlMetadata('Resizable', '/components/resizable')
}

export default function ResizableRoute() {
  return <ResizablePage />
}

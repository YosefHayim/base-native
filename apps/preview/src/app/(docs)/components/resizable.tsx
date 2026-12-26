import { writeControlMetadata } from '@/docs/page-metadata'
import { ResizablePage } from '@/pages/resizable-page'

export function generateMetadata() {
  return writeControlMetadata('Resizable')
}

export default function ResizableRoute() {
  return <ResizablePage />
}

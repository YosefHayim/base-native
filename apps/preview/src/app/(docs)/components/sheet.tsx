import { writeControlMetadata } from '@/docs/page-metadata'
import { SheetPage } from '@/pages/sheet-page'

export function generateMetadata() {
  return writeControlMetadata('Sheet', '/components/sheet')
}

export default function SheetRoute() {
  return <SheetPage />
}

import copy from '@/copy/sheet.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SheetPage } from '@/pages/sheet-page'

export function generateMetadata() {
  return writeControlMetadata('Sheet', '/components/sheet', copy.description)
}

export default function SheetRoute() {
  return <SheetPage />
}

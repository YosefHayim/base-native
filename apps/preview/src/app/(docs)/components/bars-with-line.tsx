import copy from '@/copy/bars-with-line.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { BarsWithLinePage } from '@/pages/bars-with-line-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Bars with a line',
    '/components/bars-with-line',
    copy.description,
  )
}

export default function BarsWithLineRoute() {
  return <BarsWithLinePage />
}

import copy from '@/copy/one-line.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { OneLinePage } from '@/pages/one-line-page'

export function generateMetadata() {
  return writeControlMetadata(
    'One line',
    '/components/one-line',
    copy.description,
  )
}

export default function OneLineRoute() {
  return <OneLinePage />
}

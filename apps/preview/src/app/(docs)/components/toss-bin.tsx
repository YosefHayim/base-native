import copy from '@/copy/toss-bin.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TossBinPage } from '@/pages/toss-bin-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Toss bin',
    '/components/toss-bin',
    copy.description,
  )
}

export default function TossBinRoute() {
  return <TossBinPage />
}

import copy from '@/copy/mercury.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MercuryPage } from '@/pages/mercury-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Mercury',
    '/components/mercury',
    copy.description,
  )
}

export default function MercuryRoute() {
  return <MercuryPage />
}

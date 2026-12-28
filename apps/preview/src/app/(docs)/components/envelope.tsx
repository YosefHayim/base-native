import copy from '@/copy/envelope.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { EnvelopePage } from '@/pages/envelope-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Envelope',
    '/components/envelope',
    copy.description,
  )
}

export default function EnvelopeRoute() {
  return <EnvelopePage />
}

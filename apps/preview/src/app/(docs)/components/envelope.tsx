import { writeControlMetadata } from '@/docs/page-metadata'
import { EnvelopePage } from '@/pages/envelope-page'

export function generateMetadata() {
  return writeControlMetadata('Envelope', '/components/envelope')
}

export default function EnvelopeRoute() {
  return <EnvelopePage />
}

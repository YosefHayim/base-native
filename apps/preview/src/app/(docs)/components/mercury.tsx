import { writeControlMetadata } from '@/docs/page-metadata'
import { MercuryPage } from '@/pages/mercury-page'

export function generateMetadata() {
  return writeControlMetadata('Mercury')
}

export default function MercuryRoute() {
  return <MercuryPage />
}

import { writeControlMetadata } from '@/docs/page-metadata'
import { SpinnerPage } from '@/pages/spinner-page'

export function generateMetadata() {
  return writeControlMetadata('Spinner')
}

export default function SpinnerRoute() {
  return <SpinnerPage />
}

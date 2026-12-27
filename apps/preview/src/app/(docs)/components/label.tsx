import { writeControlMetadata } from '@/docs/page-metadata'
import { LabelPage } from '@/pages/label-page'

export function generateMetadata() {
  return writeControlMetadata('Label', '/components/label')
}

export default function LabelRoute() {
  return <LabelPage />
}

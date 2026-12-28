import copy from '@/copy/label.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { LabelPage } from '@/pages/label-page'

export function generateMetadata() {
  return writeControlMetadata('Label', '/components/label', copy.description)
}

export default function LabelRoute() {
  return <LabelPage />
}

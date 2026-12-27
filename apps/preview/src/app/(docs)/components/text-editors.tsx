import { writeControlMetadata } from '@/docs/page-metadata'
import { TextEditorsPage } from '@/pages/text-editors-page'

export function generateMetadata() {
  return writeControlMetadata('Text editors', '/components/text-editors')
}

export default function TextEditorsRoute() {
  return <TextEditorsPage />
}

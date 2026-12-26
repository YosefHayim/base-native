import { writeControlMetadata } from '@/docs/page-metadata'
import { TextEditorsPage } from '@/pages/text-editors-page'

export function generateMetadata() {
  return writeControlMetadata('Text editors')
}

export default function TextEditorsRoute() {
  return <TextEditorsPage />
}

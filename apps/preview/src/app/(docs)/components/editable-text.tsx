import { writeControlMetadata } from '@/docs/page-metadata'
import { EditableTextPage } from '@/pages/editable-text-page'

export function generateMetadata() {
  return writeControlMetadata('Editable text', '/components/editable-text')
}

export default function EditableTextRoute() {
  return <EditableTextPage />
}

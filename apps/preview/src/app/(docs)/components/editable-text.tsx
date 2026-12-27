import { writeControlMetadata } from '@/docs/page-metadata'
import { EditableTextPage } from '@/pages/editable-text-page'

export function generateMetadata() {
  return writeControlMetadata('Editable text')
}

export default function EditableTextRoute() {
  return <EditableTextPage />
}

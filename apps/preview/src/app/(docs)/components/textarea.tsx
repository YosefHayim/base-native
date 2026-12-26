import { writeControlMetadata } from '@/docs/page-metadata'
import { TextareaPage } from '@/pages/textarea-page'

export function generateMetadata() {
  return writeControlMetadata('Textarea')
}

export default function TextareaRoute() {
  return <TextareaPage />
}

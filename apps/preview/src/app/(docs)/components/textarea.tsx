import copy from '@/copy/textarea.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TextareaPage } from '@/pages/textarea-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Textarea',
    '/components/textarea',
    copy.description,
  )
}

export default function TextareaRoute() {
  return <TextareaPage />
}

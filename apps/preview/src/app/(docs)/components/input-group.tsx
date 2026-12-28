import copy from '@/copy/input-group.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { InputGroupPage } from '@/pages/input-group-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Input group',
    '/components/input-group',
    copy.description,
  )
}

export default function InputGroupRoute() {
  return <InputGroupPage />
}

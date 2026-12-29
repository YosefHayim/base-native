import copy from '@/copy/drop-to-add.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DropToAddPage } from '@/pages/drop-to-add-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Drop to add',
    '/components/drop-to-add',
    copy.description,
  )
}

export default function DropToAddRoute() {
  return <DropToAddPage />
}

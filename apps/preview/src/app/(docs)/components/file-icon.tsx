import copy from '@/copy/file-icon.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FileIconPage } from '@/pages/file-icon-page'

export function generateMetadata() {
  return writeControlMetadata(
    'File icon',
    '/components/file-icon',
    copy.description,
  )
}

export default function FileIconRoute() {
  return <FileIconPage />
}

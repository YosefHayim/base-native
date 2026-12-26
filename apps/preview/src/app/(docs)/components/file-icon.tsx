import { writeControlMetadata } from '@/docs/page-metadata'
import { FileIconPage } from '@/pages/file-icon-page'

export function generateMetadata() {
  return writeControlMetadata('File icon')
}

export default function FileIconRoute() {
  return <FileIconPage />
}

import copy from '@/copy/file-upload.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FileUploadPage } from '@/pages/file-upload-page'

export function generateMetadata() {
  return writeControlMetadata(
    'File upload',
    '/components/file-upload',
    copy.description,
  )
}

export default function FileUploadRoute() {
  return <FileUploadPage />
}

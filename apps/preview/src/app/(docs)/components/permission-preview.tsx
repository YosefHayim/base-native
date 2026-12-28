import copy from '@/copy/permission-preview.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PermissionPreviewPage } from '@/pages/permission-preview-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Permission preview',
    '/components/permission-preview',
    copy.description,
  )
}

export default function PermissionPreviewRoute() {
  return <PermissionPreviewPage />
}

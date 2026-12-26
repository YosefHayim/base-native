import { writeControlMetadata } from '@/docs/page-metadata'
import { PermissionPreviewPage } from '@/pages/permission-preview-page'

export function generateMetadata() {
  return writeControlMetadata('Permission preview')
}

export default function PermissionPreviewRoute() {
  return <PermissionPreviewPage />
}

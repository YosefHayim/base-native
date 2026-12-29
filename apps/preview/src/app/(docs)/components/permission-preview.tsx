import copy from '@/copy/permission-preview.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { permissionPreviewPlayground } from '@/docs/playgrounds/permission-preview'
import { PermissionPreviewExamples } from '@/pages/permission-preview-examples'
import { PermissionPreviewShowcase } from '@/pages/permission-preview-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/permission-preview',
    copy.description,
  )
}

export default function PermissionPreviewPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={permissionPreviewPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PermissionPreviewShowcase />}
      title={copy.title}
    >
      <PermissionPreviewExamples />
    </ComponentPage>
  )
}

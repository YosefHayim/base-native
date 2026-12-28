import copy from '@/copy/permission-preview.json'
import { ComponentPage } from '@/docs/component-page'
import { permissionPreviewPlayground } from '@/docs/playgrounds/permission-preview'
import { PermissionPreviewPreview } from '@/pages/permission-preview-preview'
import { PermissionPreviewShowcase } from '@/pages/permission-preview-showcase'

export function PermissionPreviewPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={permissionPreviewPlayground}
      previewPath="/preview/permission-preview"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PermissionPreviewShowcase />}
      title={copy.title}
    >
      <PermissionPreviewPreview />
    </ComponentPage>
  )
}

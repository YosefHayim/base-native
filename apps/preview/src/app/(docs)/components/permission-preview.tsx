// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/permission-preview.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { permissionPreviewPlayground } from '@/docs/playgrounds/feedback/permission-preview'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PermissionPreviewExamples } from '@/examples/feedback/permission-preview-examples'
import { PermissionPreviewShowcase } from '@/examples/feedback/permission-preview-showcase'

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

// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PermissionPreviewExamples } from '@/components/feedback/permission-preview/examples'
import { permissionPreviewPlayground } from '@/components/feedback/permission-preview/playground'
import { PermissionPreviewShowcase } from '@/components/feedback/permission-preview/showcase'
import copy from '@/components/feedback/permission-preview/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

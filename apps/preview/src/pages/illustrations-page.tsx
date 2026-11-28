import copy from '@/copy/illustrations.json'
import { ComponentPage } from '@/docs/component-page'
import { IllustrationsPreview } from '@/pages/illustrations-preview'

export function IllustrationsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/illustrations"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <IllustrationsPreview />
    </ComponentPage>
  )
}

import copy from '@/copy/spinner.json'
import { ComponentPage } from '@/docs/component-page'
import { SpinnerPreview } from '@/pages/spinner-preview'

export function SpinnerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/spinner"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SpinnerPreview />
    </ComponentPage>
  )
}

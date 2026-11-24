import copy from '@/copy/progress.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ProgressPreview } from '@/pages/progress-preview'

export function ProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/progress"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <ProgressPreview />
    </ComponentPage>
  )
}

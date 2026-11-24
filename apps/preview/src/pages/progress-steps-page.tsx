import copy from '@/copy/progress-steps.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ProgressStepsPreview } from '@/pages/progress-steps-preview'

export function ProgressStepsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/progress-steps"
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
      <ProgressStepsPreview />
    </ComponentPage>
  )
}

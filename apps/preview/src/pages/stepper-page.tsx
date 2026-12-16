import copy from '@/copy/stepper.json'
import { ComponentPage } from '@/docs/component-page'
import { StepperPreview } from '@/pages/stepper-preview'

export function StepperPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/stepper"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <StepperPreview />
    </ComponentPage>
  )
}

import copy from '@/copy/spinner.json'
import { ComponentPage } from '@/docs/component-page'
import { spinnerPlayground } from '@/docs/playgrounds/spinner'
import { SpinnerPreview } from '@/pages/spinner-preview'
import { SpinnerShowcase } from '@/pages/spinner-showcase'

export function SpinnerPage() {
  return (
    <ComponentPage
      showcase={<SpinnerShowcase />}
      description={copy.description}
      playground={spinnerPlayground}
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

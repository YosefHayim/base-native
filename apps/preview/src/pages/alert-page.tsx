import copy from '@/copy/alert.json'
import { ComponentPage } from '@/docs/component-page'
import { alertPlayground } from '@/docs/playgrounds/alert'
import { AlertPreview } from '@/pages/alert-preview'
import { AlertShowcase } from '@/pages/alert-showcase'

export function AlertPage() {
  return (
    <ComponentPage
      showcase={<AlertShowcase />}
      description={copy.description}
      playground={alertPlayground}
      previewPath="/preview/alert"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <AlertPreview />
    </ComponentPage>
  )
}

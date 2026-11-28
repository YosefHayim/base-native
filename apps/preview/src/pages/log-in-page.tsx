import copy from '@/copy/log-in.json'
import { ComponentPage } from '@/docs/component-page'
import { LogInPreview } from '@/pages/log-in-preview'

export function LogInPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/log-in"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <LogInPreview />
    </ComponentPage>
  )
}

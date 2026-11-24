import copy from '@/copy/log-in.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { LogInPreview } from '@/pages/log-in-preview'

export function LogInPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/log-in"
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
      <LogInPreview />
    </ComponentPage>
  )
}

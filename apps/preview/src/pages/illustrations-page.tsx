import copy from '@/copy/illustrations.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { IllustrationsPreview } from '@/pages/illustrations-preview'

export function IllustrationsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/illustrations"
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
      <IllustrationsPreview />
    </ComponentPage>
  )
}

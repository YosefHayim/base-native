import copy from '@/copy/settings-02.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { Settings02Preview } from '@/pages/settings-02-preview'

export function Settings02Page() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/settings-02"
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
      <Settings02Preview />
    </ComponentPage>
  )
}

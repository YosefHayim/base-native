import copy from '@/copy/native-select.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { NativeSelectPreview } from '@/pages/native-select-preview'

export function NativeSelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/native-select"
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
      <NativeSelectPreview />
    </ComponentPage>
  )
}

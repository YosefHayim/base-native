import copy from '@/copy/native-select.json'
import { ComponentPage } from '@/docs/component-page'
import { NativeSelectPreview } from '@/pages/native-select-preview'

export function NativeSelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/native-select"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <NativeSelectPreview />
    </ComponentPage>
  )
}

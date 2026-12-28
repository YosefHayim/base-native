import copy from '@/copy/native-select.json'
import { ComponentPage } from '@/docs/component-page'
import { nativeSelectPlayground } from '@/docs/playgrounds/native-select'
import { NativeSelectPreview } from '@/pages/native-select-preview'
import { NativeSelectShowcase } from '@/pages/native-select-showcase'

export function NativeSelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={nativeSelectPlayground}
      previewPath="/preview/native-select"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NativeSelectShowcase />}
      title={copy.title}
    >
      <NativeSelectPreview />
    </ComponentPage>
  )
}

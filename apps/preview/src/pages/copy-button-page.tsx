import copy from '@/copy/copy-button.json'
import { ComponentPage } from '@/docs/component-page'
import { copyButtonPlayground } from '@/docs/playgrounds/copy-button'
import { CopyButtonPreview } from '@/pages/copy-button-preview'
import { CopyButtonShowcase } from '@/pages/copy-button-showcase'

export function CopyButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={copyButtonPlayground}
      previewPath="/preview/copy-button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CopyButtonShowcase />}
      title={copy.title}
    >
      <CopyButtonPreview />
    </ComponentPage>
  )
}

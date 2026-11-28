import copy from '@/copy/text-editors.json'
import { ComponentPage } from '@/docs/component-page'
import { TextEditorsPreview } from '@/pages/text-editors-preview'

export function TextEditorsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/text-editors"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <TextEditorsPreview />
    </ComponentPage>
  )
}

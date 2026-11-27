import copy from '@/copy/text-editors.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TextEditorsPreview } from '@/pages/text-editors-preview'

export function TextEditorsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/text-editors"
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
      <TextEditorsPreview />
    </ComponentPage>
  )
}

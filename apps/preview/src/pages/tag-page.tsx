import copy from '@/copy/tag.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TagPreview } from '@/pages/tag-preview'

export function TagPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tag"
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
      <TagPreview />
    </ComponentPage>
  )
}

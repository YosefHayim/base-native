import copy from '@/copy/mention-input.json'
import { ComponentPage } from '@/docs/component-page'
import { MentionInputPreview } from '@/pages/mention-input-preview'
import { MentionInputShowcase } from '@/pages/mention-input-showcase'

export function MentionInputPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/mention-input"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MentionInputShowcase />}
      title={copy.title}
    >
      <MentionInputPreview />
    </ComponentPage>
  )
}

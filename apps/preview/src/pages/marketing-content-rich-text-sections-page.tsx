import copy from '@/copy/marketing-content-rich-text-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingContentRichTextSectionsPreview } from '@/pages/marketing-content-rich-text-sections-preview'

export function MarketingContentRichTextSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-content-rich-text-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingContentRichTextSectionsPreview />
    </ComponentPage>
  )
}

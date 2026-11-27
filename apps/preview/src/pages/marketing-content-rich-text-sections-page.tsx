import copy from '@/copy/marketing-content-rich-text-sections.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingContentRichTextSectionsPreview } from '@/pages/marketing-content-rich-text-sections-preview'

export function MarketingContentRichTextSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-content-rich-text-sections"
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
      <MarketingContentRichTextSectionsPreview />
    </ComponentPage>
  )
}

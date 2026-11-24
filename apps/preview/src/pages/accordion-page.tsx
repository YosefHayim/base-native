import copy from '@/copy/accordion.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { AccordionPreview } from '@/pages/accordion-preview'

export function AccordionPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/accordion"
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
      <AccordionPreview />
    </ComponentPage>
  )
}

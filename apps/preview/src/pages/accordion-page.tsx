import copy from '@/copy/accordion.json'
import { ComponentPage } from '@/docs/component-page'
import { AccordionPreview } from '@/pages/accordion-preview'

export function AccordionPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/accordion"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <AccordionPreview />
    </ComponentPage>
  )
}

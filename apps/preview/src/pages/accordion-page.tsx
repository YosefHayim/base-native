import copy from '@/copy/accordion.json'
import { ComponentPage } from '@/docs/component-page'
import { accordionPlayground } from '@/docs/playgrounds/accordion'
import { AccordionPreview } from '@/pages/accordion-preview'
import { AccordionShowcase } from '@/pages/accordion-showcase'

export function AccordionPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={accordionPlayground}
      previewPath="/preview/accordion"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccordionShowcase />}
      title={copy.title}
    >
      <AccordionPreview />
    </ComponentPage>
  )
}

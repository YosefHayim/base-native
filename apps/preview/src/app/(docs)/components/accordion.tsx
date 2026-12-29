import copy from '@/copy/accordion.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { accordionPlayground } from '@/docs/playgrounds/accordion'
import { AccordionPreview } from '@/pages/accordion-preview'
import { AccordionShowcase } from '@/pages/accordion-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/accordion',
    copy.description,
  )
}

export default function AccordionPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={accordionPlayground}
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

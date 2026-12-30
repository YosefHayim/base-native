// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/accordion.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { accordionPlayground } from '@/docs/playgrounds/layout/accordion'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccordionExamples } from '@/examples/layout/accordion-examples'
import { AccordionShowcase } from '@/examples/layout/accordion-showcase'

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
      <AccordionExamples />
    </ComponentPage>
  )
}

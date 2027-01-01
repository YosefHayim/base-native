// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { AccordionExamples } from '@/components/layout/accordion/examples'
import { accordionPlayground } from '@/components/layout/accordion/playground'
import { AccordionShowcase } from '@/components/layout/accordion/showcase'
import copy from '@/components/layout/accordion/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TearTicketExamples } from '@/components/play/tear-ticket/examples'
import { tearTicketPlayground } from '@/components/play/tear-ticket/playground'
import { TearTicketShowcase } from '@/components/play/tear-ticket/showcase'
import copy from '@/components/play/tear-ticket/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tear-ticket',
    copy.description,
  )
}

export default function TearTicketPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tearTicketPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TearTicketShowcase />}
      title={copy.title}
    >
      <TearTicketExamples />
    </ComponentPage>
  )
}

// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/tear-ticket.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tearTicketPlayground } from '@/docs/playgrounds/play/tear-ticket'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TearTicketExamples } from '@/examples/play/tear-ticket-examples'
import { TearTicketShowcase } from '@/examples/play/tear-ticket-showcase'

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

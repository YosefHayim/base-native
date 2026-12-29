import copy from '@/copy/tear-ticket.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tearTicketPlayground } from '@/docs/playgrounds/tear-ticket'
import { TearTicketPreview } from '@/pages/tear-ticket-preview'
import { TearTicketShowcase } from '@/pages/tear-ticket-showcase'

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
      <TearTicketPreview />
    </ComponentPage>
  )
}

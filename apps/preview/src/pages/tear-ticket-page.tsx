import copy from '@/copy/tear-ticket.json'
import { ComponentPage } from '@/docs/component-page'
import { TearTicketPreview } from '@/pages/tear-ticket-preview'
import { TearTicketShowcase } from '@/pages/tear-ticket-showcase'

export function TearTicketPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tear-ticket"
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

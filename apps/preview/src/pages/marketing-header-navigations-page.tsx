import copy from '@/copy/marketing-header-navigations.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingHeaderNavigationsPreview } from '@/pages/marketing-header-navigations-preview'

export function MarketingHeaderNavigationsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-header-navigations"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingHeaderNavigationsPreview />
    </ComponentPage>
  )
}

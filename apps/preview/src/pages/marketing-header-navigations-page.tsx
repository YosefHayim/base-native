import copy from '@/copy/marketing-header-navigations.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import {
  MarketingHeaderNavigationsPreview,
} from '@/pages/marketing-header-navigations-preview'

export function MarketingHeaderNavigationsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-header-navigations"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <MarketingHeaderNavigationsPreview />
    </ComponentPage>
  )
}

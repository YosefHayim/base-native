import copy from '@/copy/marketing-team-pages.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingTeamPagesPreview } from '@/pages/marketing-team-pages-preview'

export function MarketingTeamPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-team-pages"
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
      <MarketingTeamPagesPreview />
    </ComponentPage>
  )
}

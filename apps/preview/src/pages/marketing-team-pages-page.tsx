import copy from '@/copy/marketing-team-pages.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingTeamPagesPreview } from '@/pages/marketing-team-pages-preview'

export function MarketingTeamPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-team-pages"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingTeamPagesPreview />
    </ComponentPage>
  )
}

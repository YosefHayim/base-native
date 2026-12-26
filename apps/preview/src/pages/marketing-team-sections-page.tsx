import copy from '@/copy/marketing-team-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingTeamSectionsPreview } from '@/pages/marketing-team-sections-preview'
import { MarketingTeamSectionsShowcase } from '@/pages/marketing-team-sections-showcase'

export function MarketingTeamSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-team-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingTeamSectionsShowcase />}
      title={copy.title}
    >
      <MarketingTeamSectionsPreview />
    </ComponentPage>
  )
}

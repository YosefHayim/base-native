import copy from '@/copy/marketing-team-sections.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarketingTeamSectionsPreview } from '@/pages/marketing-team-sections-preview'

export function MarketingTeamSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-team-sections"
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
      <MarketingTeamSectionsPreview />
    </ComponentPage>
  )
}

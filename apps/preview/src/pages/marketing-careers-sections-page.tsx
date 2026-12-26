import copy from '@/copy/marketing-careers-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingCareersSectionsPreview } from '@/pages/marketing-careers-sections-preview'
import { MarketingCareersSectionsShowcase } from '@/pages/marketing-careers-sections-showcase'

export function MarketingCareersSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-careers-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingCareersSectionsShowcase />}
      title={copy.title}
    >
      <MarketingCareersSectionsPreview />
    </ComponentPage>
  )
}

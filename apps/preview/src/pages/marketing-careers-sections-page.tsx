import copy from '@/copy/marketing-careers-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingCareersSectionsPreview } from '@/pages/marketing-careers-sections-preview'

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
      title={copy.title}
    >
      <MarketingCareersSectionsPreview />
    </ComponentPage>
  )
}

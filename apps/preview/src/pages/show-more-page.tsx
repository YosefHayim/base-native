import copy from '@/copy/show-more.json'
import { ComponentPage } from '@/docs/component-page'
import { showMorePlayground } from '@/docs/playgrounds/show-more'
import { ShowMorePreview } from '@/pages/show-more-preview'
import { ShowMoreShowcase } from '@/pages/show-more-showcase'

export function ShowMorePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={showMorePlayground}
      previewPath="/preview/show-more"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShowMoreShowcase />}
      title={copy.title}
    >
      <ShowMorePreview />
    </ComponentPage>
  )
}

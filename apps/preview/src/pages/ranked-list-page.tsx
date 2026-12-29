import copy from '@/copy/ranked-list.json'
import { ComponentPage } from '@/docs/component-page'
import { rankedListPlayground } from '@/docs/playgrounds/ranked-list'
import { RankedListPreview } from '@/pages/ranked-list-preview'
import { RankedListShowcase } from '@/pages/ranked-list-showcase'

export function RankedListPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={rankedListPlayground}
      previewPath="/preview/ranked-list"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RankedListShowcase />}
      title={copy.title}
    >
      <RankedListPreview />
    </ComponentPage>
  )
}

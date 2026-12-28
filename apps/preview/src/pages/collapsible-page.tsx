import copy from '@/copy/collapsible.json'
import { ComponentPage } from '@/docs/component-page'
import { collapsiblePlayground } from '@/docs/playgrounds/collapsible'
import { CollapsiblePreview } from '@/pages/collapsible-preview'
import { CollapsibleShowcase } from '@/pages/collapsible-showcase'

export function CollapsiblePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={collapsiblePlayground}
      previewPath="/preview/collapsible"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CollapsibleShowcase />}
      title={copy.title}
    >
      <CollapsiblePreview />
    </ComponentPage>
  )
}

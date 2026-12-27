import copy from '@/copy/grouped-bars.json'
import { ComponentPage } from '@/docs/component-page'
import { GroupedBarsPreview } from '@/pages/grouped-bars-preview'
import { GroupedBarsShowcase } from '@/pages/grouped-bars-showcase'

export function GroupedBarsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/grouped-bars"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GroupedBarsShowcase />}
      title={copy.title}
    >
      <GroupedBarsPreview />
    </ComponentPage>
  )
}

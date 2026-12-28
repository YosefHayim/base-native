import copy from '@/copy/label.json'
import { ComponentPage } from '@/docs/component-page'
import { labelPlayground } from '@/docs/playgrounds/label'
import { LabelPreview } from '@/pages/label-preview'
import { LabelShowcase } from '@/pages/label-showcase'

export function LabelPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={labelPlayground}
      previewPath="/preview/label"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LabelShowcase />}
      title={copy.title}
    >
      <LabelPreview />
    </ComponentPage>
  )
}

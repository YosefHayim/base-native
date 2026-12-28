import copy from '@/copy/illustrations.json'
import { ComponentPage } from '@/docs/component-page'
import { illustrationsPlayground } from '@/docs/playgrounds/illustrations'
import { IllustrationsPreview } from '@/pages/illustrations-preview'
import { IllustrationsShowcase } from '@/pages/illustrations-showcase'

export function IllustrationsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={illustrationsPlayground}
      previewPath="/preview/illustrations"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<IllustrationsShowcase />}
      title={copy.title}
    >
      <IllustrationsPreview />
    </ComponentPage>
  )
}

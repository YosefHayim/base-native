import copy from '@/copy/glass.json'
import { ComponentPage } from '@/docs/component-page'
import { glassPlayground } from '@/docs/playgrounds/glass'
import { GlassPreview } from '@/pages/glass-preview'
import { GlassShowcase } from '@/pages/glass-showcase'

export function GlassPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={glassPlayground}
      previewPath="/preview/glass"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GlassShowcase />}
      title={copy.title}
    >
      <GlassPreview />
    </ComponentPage>
  )
}

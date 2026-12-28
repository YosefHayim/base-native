import copy from '@/copy/glow-border.json'
import { ComponentPage } from '@/docs/component-page'
import { glowBorderPlayground } from '@/docs/playgrounds/glow-border'
import { GlowBorderPreview } from '@/pages/glow-border-preview'
import { GlowBorderShowcase } from '@/pages/glow-border-showcase'

export function GlowBorderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={glowBorderPlayground}
      previewPath="/preview/glow-border"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GlowBorderShowcase />}
      title={copy.title}
    >
      <GlowBorderPreview />
    </ComponentPage>
  )
}

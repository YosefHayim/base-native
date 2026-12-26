import copy from '@/copy/marquee.json'
import { ComponentPage } from '@/docs/component-page'
import { MarqueePreview } from '@/pages/marquee-preview'
import { MarqueeShowcase } from '@/pages/marquee-showcase'

export function MarqueePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marquee"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarqueeShowcase />}
      title={copy.title}
    >
      <MarqueePreview />
    </ComponentPage>
  )
}

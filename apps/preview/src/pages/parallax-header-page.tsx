import copy from '@/copy/parallax-header.json'
import { ComponentPage } from '@/docs/component-page'
import { parallaxHeaderPlayground } from '@/docs/playgrounds/parallax-header'
import { ParallaxHeaderPreview } from '@/pages/parallax-header-preview'
import { ParallaxHeaderShowcase } from '@/pages/parallax-header-showcase'

export function ParallaxHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={parallaxHeaderPlayground}
      previewPath="/preview/parallax-header"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ParallaxHeaderShowcase />}
      title={copy.title}
    >
      <ParallaxHeaderPreview />
    </ComponentPage>
  )
}

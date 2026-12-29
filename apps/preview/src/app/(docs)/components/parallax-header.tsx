import copy from '@/copy/parallax-header.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { parallaxHeaderPlayground } from '@/docs/playgrounds/parallax-header'
import { ParallaxHeaderExamples } from '@/pages/parallax-header-examples'
import { ParallaxHeaderShowcase } from '@/pages/parallax-header-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/parallax-header',
    copy.description,
  )
}

export default function ParallaxHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={parallaxHeaderPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ParallaxHeaderShowcase />}
      title={copy.title}
    >
      <ParallaxHeaderExamples />
    </ComponentPage>
  )
}

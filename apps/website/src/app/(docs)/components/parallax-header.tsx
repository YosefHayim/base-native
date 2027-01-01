// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ParallaxHeaderExamples } from '@/components/motion/parallax-header/examples'
import { parallaxHeaderPlayground } from '@/components/motion/parallax-header/playground'
import { ParallaxHeaderShowcase } from '@/components/motion/parallax-header/showcase'
import copy from '@/components/motion/parallax-header/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

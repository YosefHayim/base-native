// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/parallax-header.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { parallaxHeaderPlayground } from '@/docs/playgrounds/motion/parallax-header'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ParallaxHeaderExamples } from '@/examples/motion/parallax-header-examples'
import { ParallaxHeaderShowcase } from '@/examples/motion/parallax-header-showcase'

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

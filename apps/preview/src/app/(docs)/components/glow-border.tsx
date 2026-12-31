// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/glow-border.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { glowBorderPlayground } from '@/docs/playgrounds/motion/glow-border'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { GlowBorderExamples } from '@/examples/motion/glow-border-examples'
import { GlowBorderShowcase } from '@/examples/motion/glow-border-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/glow-border',
    copy.description,
  )
}

export default function GlowBorderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={glowBorderPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GlowBorderShowcase />}
      title={copy.title}
    >
      <GlowBorderExamples />
    </ComponentPage>
  )
}

// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { GlowBorderExamples } from '@/components/motion/glow-border/examples'
import { glowBorderPlayground } from '@/components/motion/glow-border/playground'
import { GlowBorderShowcase } from '@/components/motion/glow-border/showcase'
import copy from '@/components/motion/glow-border/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

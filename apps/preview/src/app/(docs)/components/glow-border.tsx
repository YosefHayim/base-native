import copy from '@/copy/glow-border.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { glowBorderPlayground } from '@/docs/playgrounds/glow-border'
import { GlowBorderExamples } from '@/pages/glow-border-examples'
import { GlowBorderShowcase } from '@/pages/glow-border-showcase'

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

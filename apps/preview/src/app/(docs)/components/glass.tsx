import copy from '@/copy/glass.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { glassPlayground } from '@/docs/playgrounds/glass'
import { GlassExamples } from '@/pages/glass-examples'
import { GlassShowcase } from '@/pages/glass-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/glass', copy.description)
}

export default function GlassPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={glassPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GlassShowcase />}
      title={copy.title}
    >
      <GlassExamples />
    </ComponentPage>
  )
}

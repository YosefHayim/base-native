import copy from '@/copy/tilt-card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tiltCardPlayground } from '@/docs/playgrounds/tilt-card'
import { TiltCardExamples } from '@/pages/tilt-card-examples'
import { TiltCardShowcase } from '@/pages/tilt-card-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tilt-card',
    copy.description,
  )
}

export default function TiltCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tiltCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TiltCardShowcase />}
      title={copy.title}
    >
      <TiltCardExamples />
    </ComponentPage>
  )
}

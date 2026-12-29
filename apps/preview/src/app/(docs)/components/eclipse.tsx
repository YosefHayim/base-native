import copy from '@/copy/eclipse.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { eclipsePlayground } from '@/docs/playgrounds/eclipse'
import { EclipseExamples } from '@/pages/eclipse-examples'
import { EclipseShowcase } from '@/pages/eclipse-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/eclipse',
    copy.description,
  )
}

export default function EclipsePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={eclipsePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EclipseShowcase />}
      title={copy.title}
    >
      <EclipseExamples />
    </ComponentPage>
  )
}

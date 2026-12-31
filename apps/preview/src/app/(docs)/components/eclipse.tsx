// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/eclipse.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { eclipsePlayground } from '@/docs/playgrounds/ai/eclipse'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { EclipseExamples } from '@/examples/ai/eclipse-examples'
import { EclipseShowcase } from '@/examples/ai/eclipse-showcase'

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

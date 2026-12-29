import copy from '@/copy/illustrations.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { illustrationsPlayground } from '@/docs/playgrounds/illustrations'
import { IllustrationsExamples } from '@/pages/illustrations-examples'
import { IllustrationsShowcase } from '@/pages/illustrations-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/illustrations',
    copy.description,
  )
}

export default function IllustrationsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={illustrationsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<IllustrationsShowcase />}
      title={copy.title}
    >
      <IllustrationsExamples />
    </ComponentPage>
  )
}

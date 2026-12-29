import copy from '@/copy/one-line.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { oneLinePlayground } from '@/docs/playgrounds/one-line'
import { OneLineExamples } from '@/pages/one-line-examples'
import { OneLineShowcase } from '@/pages/one-line-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/one-line',
    copy.description,
  )
}

export default function OneLinePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={oneLinePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<OneLineShowcase />}
      title={copy.title}
    >
      <OneLineExamples />
    </ComponentPage>
  )
}

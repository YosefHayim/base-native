// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/one-line.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { oneLinePlayground } from '@/docs/playgrounds/ai/one-line'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { OneLineExamples } from '@/examples/ai/one-line-examples'
import { OneLineShowcase } from '@/examples/ai/one-line-showcase'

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

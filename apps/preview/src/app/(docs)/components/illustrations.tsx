// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/illustrations.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { illustrationsPlayground } from '@/docs/playgrounds/illustrations/illustrations'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { IllustrationsExamples } from '@/examples/illustrations/illustrations-examples'
import { IllustrationsShowcase } from '@/examples/illustrations/illustrations-showcase'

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

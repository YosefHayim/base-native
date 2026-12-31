// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/index-bar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { indexBarPlayground } from '@/docs/playgrounds/navigation/index-bar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { IndexBarExamples } from '@/examples/navigation/index-bar-examples'
import { IndexBarShowcase } from '@/examples/navigation/index-bar-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/index-bar',
    copy.description,
  )
}

export default function IndexBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={indexBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<IndexBarShowcase />}
      title={copy.title}
    >
      <IndexBarExamples />
    </ComponentPage>
  )
}

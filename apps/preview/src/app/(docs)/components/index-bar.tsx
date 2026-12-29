import copy from '@/copy/index-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { indexBarPlayground } from '@/docs/playgrounds/index-bar'
import { IndexBarExamples } from '@/pages/index-bar-examples'
import { IndexBarShowcase } from '@/pages/index-bar-showcase'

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

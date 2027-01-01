// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { IndexBarExamples } from '@/components/navigation/index-bar/examples'
import { indexBarPlayground } from '@/components/navigation/index-bar/playground'
import { IndexBarShowcase } from '@/components/navigation/index-bar/showcase'
import copy from '@/components/navigation/index-bar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

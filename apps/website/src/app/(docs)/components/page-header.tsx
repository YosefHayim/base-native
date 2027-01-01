// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PageHeaderExamples } from '@/components/navigation/page-header/examples'
import { pageHeaderPlayground } from '@/components/navigation/page-header/playground'
import { PageHeaderShowcase } from '@/components/navigation/page-header/showcase'
import copy from '@/components/navigation/page-header/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/page-header',
    copy.description,
  )
}

export default function PageHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={pageHeaderPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PageHeaderShowcase />}
      title={copy.title}
    >
      <PageHeaderExamples />
    </ComponentPage>
  )
}

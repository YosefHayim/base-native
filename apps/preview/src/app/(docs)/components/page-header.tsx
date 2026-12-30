// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/page-header.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { pageHeaderPlayground } from '@/docs/playgrounds/navigation/page-header'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PageHeaderExamples } from '@/examples/navigation/page-header-examples'
import { PageHeaderShowcase } from '@/examples/navigation/page-header-showcase'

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

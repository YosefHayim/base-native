import copy from '@/copy/page-header.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { pageHeaderPlayground } from '@/docs/playgrounds/page-header'
import { PageHeaderExamples } from '@/pages/page-header-examples'
import { PageHeaderShowcase } from '@/pages/page-header-showcase'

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

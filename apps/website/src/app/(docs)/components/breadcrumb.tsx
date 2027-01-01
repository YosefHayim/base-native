// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BreadcrumbExamples } from '@/components/navigation/breadcrumb/examples'
import { breadcrumbPlayground } from '@/components/navigation/breadcrumb/playground'
import { BreadcrumbShowcase } from '@/components/navigation/breadcrumb/showcase'
import copy from '@/components/navigation/breadcrumb/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/breadcrumb',
    copy.description,
  )
}

export default function BreadcrumbPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={breadcrumbPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BreadcrumbShowcase />}
      title={copy.title}
    >
      <BreadcrumbExamples />
    </ComponentPage>
  )
}

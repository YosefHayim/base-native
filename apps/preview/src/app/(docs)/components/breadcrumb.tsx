import copy from '@/copy/breadcrumb.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { breadcrumbPlayground } from '@/docs/playgrounds/breadcrumb'
import { BreadcrumbExamples } from '@/pages/breadcrumb-examples'
import { BreadcrumbShowcase } from '@/pages/breadcrumb-showcase'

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

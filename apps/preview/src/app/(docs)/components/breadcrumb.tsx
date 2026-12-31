// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/breadcrumb.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { breadcrumbPlayground } from '@/docs/playgrounds/navigation/breadcrumb'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BreadcrumbExamples } from '@/examples/navigation/breadcrumb-examples'
import { BreadcrumbShowcase } from '@/examples/navigation/breadcrumb-showcase'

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

// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/scroll-area.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { scrollAreaPlayground } from '@/docs/playgrounds/layout/scroll-area'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ScrollAreaExamples } from '@/examples/layout/scroll-area-examples'
import { ScrollAreaShowcase } from '@/examples/layout/scroll-area-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/scroll-area',
    copy.description,
  )
}

export default function ScrollAreaPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={scrollAreaPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScrollAreaShowcase />}
      title={copy.title}
    >
      <ScrollAreaExamples />
    </ComponentPage>
  )
}

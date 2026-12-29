import copy from '@/copy/scroll-area.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { scrollAreaPlayground } from '@/docs/playgrounds/scroll-area'
import { ScrollAreaExamples } from '@/pages/scroll-area-examples'
import { ScrollAreaShowcase } from '@/pages/scroll-area-showcase'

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

import copy from '@/copy/scroll-progress.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { scrollProgressPlayground } from '@/docs/playgrounds/scroll-progress'
import { ScrollProgressExamples } from '@/pages/scroll-progress-examples'
import { ScrollProgressShowcase } from '@/pages/scroll-progress-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/scroll-progress',
    copy.description,
  )
}

export default function ScrollProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={scrollProgressPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScrollProgressShowcase />}
      title={copy.title}
    >
      <ScrollProgressExamples />
    </ComponentPage>
  )
}

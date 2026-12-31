// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/scroll-progress.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { scrollProgressPlayground } from '@/docs/playgrounds/navigation/scroll-progress'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ScrollProgressExamples } from '@/examples/navigation/scroll-progress-examples'
import { ScrollProgressShowcase } from '@/examples/navigation/scroll-progress-showcase'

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

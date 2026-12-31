// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/scroll-fade.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { scrollFadePlayground } from '@/docs/playgrounds/layout/scroll-fade'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ScrollFadeExamples } from '@/examples/layout/scroll-fade-examples'
import { ScrollFadeShowcase } from '@/examples/layout/scroll-fade-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/scroll-fade',
    copy.description,
  )
}

export default function ScrollFadePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={scrollFadePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScrollFadeShowcase />}
      title={copy.title}
    >
      <ScrollFadeExamples />
    </ComponentPage>
  )
}

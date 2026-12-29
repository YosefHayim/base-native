import copy from '@/copy/scroll-fade.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { scrollFadePlayground } from '@/docs/playgrounds/scroll-fade'
import { ScrollFadeExamples } from '@/pages/scroll-fade-examples'
import { ScrollFadeShowcase } from '@/pages/scroll-fade-showcase'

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

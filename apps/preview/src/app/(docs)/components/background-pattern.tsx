// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/background-pattern.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { backgroundPatternPlayground } from '@/docs/playgrounds/layout/background-pattern'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BackgroundPatternExamples } from '@/examples/layout/background-pattern-examples'
import { BackgroundPatternShowcase } from '@/examples/layout/background-pattern-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/background-pattern',
    copy.description,
  )
}

export default function BackgroundPatternPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={backgroundPatternPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BackgroundPatternShowcase />}
      title={copy.title}
    >
      <BackgroundPatternExamples />
    </ComponentPage>
  )
}

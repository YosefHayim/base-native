// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BackgroundPatternExamples } from '@/components/layout/background-pattern/examples'
import { backgroundPatternPlayground } from '@/components/layout/background-pattern/playground'
import { BackgroundPatternShowcase } from '@/components/layout/background-pattern/showcase'
import copy from '@/components/layout/background-pattern/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

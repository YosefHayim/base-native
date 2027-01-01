// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { RotatingWordsExamples } from '@/components/motion/rotating-words/examples'
import { rotatingWordsPlayground } from '@/components/motion/rotating-words/playground'
import { RotatingWordsShowcase } from '@/components/motion/rotating-words/showcase'
import copy from '@/components/motion/rotating-words/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/rotating-words',
    copy.description,
  )
}

export default function RotatingWordsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={rotatingWordsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RotatingWordsShowcase />}
      title={copy.title}
    >
      <RotatingWordsExamples />
    </ComponentPage>
  )
}

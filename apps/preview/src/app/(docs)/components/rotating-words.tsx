// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/rotating-words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { rotatingWordsPlayground } from '@/docs/playgrounds/motion/rotating-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { RotatingWordsExamples } from '@/examples/motion/rotating-words-examples'
import { RotatingWordsShowcase } from '@/examples/motion/rotating-words-showcase'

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

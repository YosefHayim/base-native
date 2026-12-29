import copy from '@/copy/rotating-words.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { rotatingWordsPlayground } from '@/docs/playgrounds/rotating-words'
import { RotatingWordsExamples } from '@/pages/rotating-words-examples'
import { RotatingWordsShowcase } from '@/pages/rotating-words-showcase'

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

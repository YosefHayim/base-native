import copy from '@/copy/problem-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { problemScreenPlayground } from '@/docs/playgrounds/problem-screen'
import { describeWords } from '@/docs/screen-words'
import { ProblemScreenExamples } from '@/pages/problem-screen-examples'
import { ProblemScreenShowcase } from '@/pages/problem-screen-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/problem-screen',
    copy.description,
  )
}

export default function ProblemScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={problemScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('ProblemWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProblemScreenShowcase />}
      title={copy.title}
    >
      <ProblemScreenExamples />
    </ComponentPage>
  )
}

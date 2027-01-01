import copy from '@/copy/problem-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { problemScreenPlayground } from '@/docs/playgrounds/screens/problem-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ProblemScreenExamples } from '@/examples/screens/problem-screen-examples'
import { ProblemScreenShowcase } from '@/examples/screens/problem-screen-showcase'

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

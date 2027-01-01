import { ProblemScreenExamples } from '@/components/screens/problem-screen/examples'
import { problemScreenPlayground } from '@/components/screens/problem-screen/playground'
import { ProblemScreenShowcase } from '@/components/screens/problem-screen/showcase'
import copy from '@/components/screens/problem-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

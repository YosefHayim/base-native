import copy from '@/copy/problem-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { problemScreenPlayground } from '@/docs/playgrounds/problem-screen'
import { describeWords } from '@/docs/screen-words'
import { ProblemScreenShowcase } from '@/pages/problem-screen-showcase'
import { ProblemScreenPreview } from './problem-screen-preview'

export function ProblemScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={problemScreenPlayground}
      previewPath="/preview/problem-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('ProblemWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProblemScreenShowcase />}
      title={copy.title}
    >
      <ProblemScreenPreview />
    </ComponentPage>
  )
}

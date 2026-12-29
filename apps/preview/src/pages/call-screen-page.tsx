import copy from '@/copy/call-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { callScreenPlayground } from '@/docs/playgrounds/call-screen'
import { describeWords } from '@/docs/screen-words'
import { CallScreenShowcase } from '@/pages/call-screen-showcase'
import { CallScreenPreview } from './call-screen-preview'

export function CallScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={callScreenPlayground}
      previewPath="/preview/call-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('CallWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CallScreenShowcase />}
      title={copy.title}
    >
      <CallScreenPreview />
    </ComponentPage>
  )
}

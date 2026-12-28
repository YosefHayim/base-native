import copy from '@/copy/countdown.json'
import { ComponentPage } from '@/docs/component-page'
import { countdownPlayground } from '@/docs/playgrounds/countdown'
import { CountdownPreview } from '@/pages/countdown-preview'
import { CountdownShowcase } from '@/pages/countdown-showcase'

export function CountdownPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={countdownPlayground}
      previewPath="/preview/countdown"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CountdownShowcase />}
      title={copy.title}
    >
      <CountdownPreview />
    </ComponentPage>
  )
}

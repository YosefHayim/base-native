import copy from '@/copy/teleprompter.json'
import { ComponentPage } from '@/docs/component-page'
import { teleprompterPlayground } from '@/docs/playgrounds/teleprompter'
import { TeleprompterPreview } from '@/pages/teleprompter-preview'
import { TeleprompterShowcase } from '@/pages/teleprompter-showcase'

export function TeleprompterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={teleprompterPlayground}
      previewPath="/preview/teleprompter"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TeleprompterShowcase />}
      title={copy.title}
    >
      <TeleprompterPreview />
    </ComponentPage>
  )
}

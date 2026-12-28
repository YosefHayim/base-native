import copy from '@/copy/dial.json'
import { ComponentPage } from '@/docs/component-page'
import { DialPreview } from '@/pages/dial-preview'
import { DialShowcase } from '@/pages/dial-showcase'

export function DialPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      previewPath="/preview/dial"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DialShowcase />}
      title={copy.title}
    >
      <DialPreview />
    </ComponentPage>
  )
}

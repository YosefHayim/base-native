import copy from '@/copy/envelope.json'
import { ComponentPage } from '@/docs/component-page'
import { envelopePlayground } from '@/docs/playgrounds/envelope'
import { EnvelopePreview } from '@/pages/envelope-preview'
import { EnvelopeShowcase } from '@/pages/envelope-showcase'

export function EnvelopePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={envelopePlayground}
      previewPath="/preview/envelope"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EnvelopeShowcase />}
      title={copy.title}
    >
      <EnvelopePreview />
    </ComponentPage>
  )
}

import copy from '@/copy/confidence-text.json'
import { ComponentPage } from '@/docs/component-page'
import { confidenceTextPlayground } from '@/docs/playgrounds/confidence-text'
import { ConfidenceTextPreview } from '@/pages/confidence-text-preview'
import { ConfidenceTextShowcase } from '@/pages/confidence-text-showcase'

export function ConfidenceTextPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={confidenceTextPlayground}
      previewPath="/preview/confidence-text"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ConfidenceTextShowcase />}
      title={copy.title}
    >
      <ConfidenceTextPreview />
    </ComponentPage>
  )
}

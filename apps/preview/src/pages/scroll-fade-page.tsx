import copy from '@/copy/scroll-fade.json'
import { ComponentPage } from '@/docs/component-page'
import { ScrollFadePreview } from '@/pages/scroll-fade-preview'
import { ScrollFadeShowcase } from '@/pages/scroll-fade-showcase'

export function ScrollFadePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/scroll-fade"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScrollFadeShowcase />}
      title={copy.title}
    >
      <ScrollFadePreview />
    </ComponentPage>
  )
}

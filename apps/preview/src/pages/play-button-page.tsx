import copy from '@/copy/play-button.json'
import { ComponentPage } from '@/docs/component-page'
import { PlayButtonPreview } from '@/pages/play-button-preview'
import { PlayButtonShowcase } from '@/pages/play-button-showcase'

export function PlayButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/play-button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PlayButtonShowcase />}
      title={copy.title}
    >
      <PlayButtonPreview />
    </ComponentPage>
  )
}

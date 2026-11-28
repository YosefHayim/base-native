import copy from '@/copy/kbd.json'
import { ComponentPage } from '@/docs/component-page'
import { KbdPreview } from '@/pages/kbd-preview'

export function KbdPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/kbd"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <KbdPreview />
    </ComponentPage>
  )
}

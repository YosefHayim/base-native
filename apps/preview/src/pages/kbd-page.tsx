import copy from '@/copy/kbd.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { KbdPreview } from '@/pages/kbd-preview'

export function KbdPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/kbd"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <KbdPreview />
    </ComponentPage>
  )
}

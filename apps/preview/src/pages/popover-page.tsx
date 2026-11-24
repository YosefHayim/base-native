import copy from '@/copy/popover.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { PopoverPreview } from '@/pages/popover-preview'

export function PopoverPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/popover"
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
      <PopoverPreview />
    </ComponentPage>
  )
}

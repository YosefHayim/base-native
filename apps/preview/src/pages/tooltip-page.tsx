import copy from '@/copy/tooltip.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TooltipPreview } from '@/pages/tooltip-preview'

export function TooltipPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tooltip"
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
      <TooltipPreview />
    </ComponentPage>
  )
}

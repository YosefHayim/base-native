import copy from '@/copy/tooltip.json'
import { ComponentPage } from '@/docs/component-page'
import { TooltipPreview } from '@/pages/tooltip-preview'
import { TooltipShowcase } from '@/pages/tooltip-showcase'

export function TooltipPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tooltip"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TooltipShowcase />}
      title={copy.title}
    >
      <TooltipPreview />
    </ComponentPage>
  )
}

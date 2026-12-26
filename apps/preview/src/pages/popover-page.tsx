import copy from '@/copy/popover.json'
import { ComponentPage } from '@/docs/component-page'
import { PopoverPreview } from '@/pages/popover-preview'
import { PopoverShowcase } from '@/pages/popover-showcase'

export function PopoverPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/popover"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PopoverShowcase />}
      title={copy.title}
    >
      <PopoverPreview />
    </ComponentPage>
  )
}

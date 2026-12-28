import copy from '@/copy/chip-group.json'
import { ComponentPage } from '@/docs/component-page'
import { ChipGroupPreview } from '@/pages/chip-group-preview'
import { ChipGroupShowcase } from '@/pages/chip-group-showcase'

export function ChipGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/chip-group"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ChipGroupShowcase />}
      title={copy.title}
    >
      <ChipGroupPreview />
    </ComponentPage>
  )
}

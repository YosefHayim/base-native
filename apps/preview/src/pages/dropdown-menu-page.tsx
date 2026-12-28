import copy from '@/copy/dropdown-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { dropdownMenuPlayground } from '@/docs/playgrounds/dropdown-menu'
import { DropdownMenuPreview } from '@/pages/dropdown-menu-preview'
import { DropdownMenuShowcase } from '@/pages/dropdown-menu-showcase'

export function DropdownMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dropdownMenuPlayground}
      previewPath="/preview/dropdown-menu"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DropdownMenuShowcase />}
      title={copy.title}
    >
      <DropdownMenuPreview />
    </ComponentPage>
  )
}

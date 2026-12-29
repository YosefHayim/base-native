import copy from '@/copy/dropdown-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dropdownMenuPlayground } from '@/docs/playgrounds/dropdown-menu'
import { DropdownMenuExamples } from '@/pages/dropdown-menu-examples'
import { DropdownMenuShowcase } from '@/pages/dropdown-menu-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/dropdown-menu',
    copy.description,
  )
}

export default function DropdownMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dropdownMenuPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DropdownMenuShowcase />}
      title={copy.title}
    >
      <DropdownMenuExamples />
    </ComponentPage>
  )
}

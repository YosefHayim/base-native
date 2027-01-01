// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import copy from '@/copy/dropdown-menu.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { dropdownMenuPlayground } from '@/docs/playgrounds/overlays/dropdown-menu'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DropdownMenuExamples } from '@/examples/overlays/dropdown-menu-examples'
import { DropdownMenuShowcase } from '@/examples/overlays/dropdown-menu-showcase'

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
      askedQuestions={copy.askedQuestions}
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

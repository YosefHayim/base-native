// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DropdownMenuExamples } from '@/components/overlays/dropdown-menu/examples'
import { dropdownMenuPlayground } from '@/components/overlays/dropdown-menu/playground'
import { DropdownMenuShowcase } from '@/components/overlays/dropdown-menu/showcase'
import copy from '@/components/overlays/dropdown-menu/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

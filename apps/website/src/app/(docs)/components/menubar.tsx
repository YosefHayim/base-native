// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MenubarExamples } from '@/components/navigation/menubar/examples'
import { menubarPlayground } from '@/components/navigation/menubar/playground'
import { MenubarShowcase } from '@/components/navigation/menubar/showcase'
import copy from '@/components/navigation/menubar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/menubar',
    copy.description,
  )
}

export default function MenubarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={menubarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MenubarShowcase />}
      title={copy.title}
    >
      <MenubarExamples />
    </ComponentPage>
  )
}

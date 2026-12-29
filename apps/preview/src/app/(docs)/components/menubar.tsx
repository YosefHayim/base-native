import copy from '@/copy/menubar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { menubarPlayground } from '@/docs/playgrounds/menubar'
import { MenubarExamples } from '@/pages/menubar-examples'
import { MenubarShowcase } from '@/pages/menubar-showcase'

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

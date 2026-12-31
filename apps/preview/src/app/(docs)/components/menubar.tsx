// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/menubar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { menubarPlayground } from '@/docs/playgrounds/navigation/menubar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MenubarExamples } from '@/examples/navigation/menubar-examples'
import { MenubarShowcase } from '@/examples/navigation/menubar-showcase'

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

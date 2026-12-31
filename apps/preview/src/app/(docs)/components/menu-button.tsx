// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/menu-button.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { menuButtonPlayground } from '@/docs/playgrounds/navigation/menu-button'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MenuButtonExamples } from '@/examples/navigation/menu-button-examples'
import { MenuButtonShowcase } from '@/examples/navigation/menu-button-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/menu-button',
    copy.description,
  )
}

export default function MenuButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={menuButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MenuButtonShowcase />}
      title={copy.title}
    >
      <MenuButtonExamples />
    </ComponentPage>
  )
}

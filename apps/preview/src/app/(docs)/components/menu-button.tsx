import copy from '@/copy/menu-button.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { menuButtonPlayground } from '@/docs/playgrounds/menu-button'
import { MenuButtonExamples } from '@/pages/menu-button-examples'
import { MenuButtonShowcase } from '@/pages/menu-button-showcase'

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

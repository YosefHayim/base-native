// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MenuButtonExamples } from '@/components/navigation/menu-button/examples'
import { menuButtonPlayground } from '@/components/navigation/menu-button/playground'
import { MenuButtonShowcase } from '@/components/navigation/menu-button/showcase'
import copy from '@/components/navigation/menu-button/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

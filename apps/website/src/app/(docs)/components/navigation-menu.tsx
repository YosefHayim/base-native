// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { NavigationMenuExamples } from '@/components/navigation/navigation-menu/examples'
import { navigationMenuPlayground } from '@/components/navigation/navigation-menu/playground'
import { NavigationMenuShowcase } from '@/components/navigation/navigation-menu/showcase'
import copy from '@/components/navigation/navigation-menu/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/navigation-menu',
    copy.description,
  )
}

export default function NavigationMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={navigationMenuPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NavigationMenuShowcase />}
      title={copy.title}
    >
      <NavigationMenuExamples />
    </ComponentPage>
  )
}

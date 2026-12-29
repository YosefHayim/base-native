import copy from '@/copy/navigation-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { navigationMenuPlayground } from '@/docs/playgrounds/navigation-menu'
import { NavigationMenuExamples } from '@/pages/navigation-menu-examples'
import { NavigationMenuShowcase } from '@/pages/navigation-menu-showcase'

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

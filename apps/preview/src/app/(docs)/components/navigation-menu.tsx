// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/navigation-menu.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { navigationMenuPlayground } from '@/docs/playgrounds/navigation/navigation-menu'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { NavigationMenuExamples } from '@/examples/navigation/navigation-menu-examples'
import { NavigationMenuShowcase } from '@/examples/navigation/navigation-menu-showcase'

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

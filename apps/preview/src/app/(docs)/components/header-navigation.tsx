// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/header-navigation.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { headerNavigationPlayground } from '@/docs/playgrounds/navigation/header-navigation'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { HeaderNavigationExamples } from '@/examples/navigation/header-navigation-examples'
import { HeaderNavigationShowcase } from '@/examples/navigation/header-navigation-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/header-navigation',
    copy.description,
  )
}

export default function HeaderNavigationPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={headerNavigationPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HeaderNavigationShowcase />}
      title={copy.title}
    >
      <HeaderNavigationExamples />
    </ComponentPage>
  )
}

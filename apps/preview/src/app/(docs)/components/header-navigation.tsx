import copy from '@/copy/header-navigation.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { headerNavigationPlayground } from '@/docs/playgrounds/header-navigation'
import { HeaderNavigationExamples } from '@/pages/header-navigation-examples'
import { HeaderNavigationShowcase } from '@/pages/header-navigation-showcase'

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

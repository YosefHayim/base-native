// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { HeaderNavigationExamples } from '@/components/navigation/header-navigation/examples'
import { headerNavigationPlayground } from '@/components/navigation/header-navigation/playground'
import { HeaderNavigationShowcase } from '@/components/navigation/header-navigation/showcase'
import copy from '@/components/navigation/header-navigation/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

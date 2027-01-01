// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { NavBarExamples } from '@/components/navigation/nav-bar/examples'
import { navBarPlayground } from '@/components/navigation/nav-bar/playground'
import { NavBarShowcase } from '@/components/navigation/nav-bar/showcase'
import copy from '@/components/navigation/nav-bar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/nav-bar',
    copy.description,
  )
}

export default function NavBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={navBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NavBarShowcase />}
      title={copy.title}
    >
      <NavBarExamples />
    </ComponentPage>
  )
}

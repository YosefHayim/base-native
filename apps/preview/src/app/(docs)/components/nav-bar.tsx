import copy from '@/copy/nav-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { navBarPlayground } from '@/docs/playgrounds/nav-bar'
import { NavBarExamples } from '@/pages/nav-bar-examples'
import { NavBarShowcase } from '@/pages/nav-bar-showcase'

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

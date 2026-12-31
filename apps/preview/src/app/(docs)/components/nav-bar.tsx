// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/nav-bar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { navBarPlayground } from '@/docs/playgrounds/navigation/nav-bar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { NavBarExamples } from '@/examples/navigation/nav-bar-examples'
import { NavBarShowcase } from '@/examples/navigation/nav-bar-showcase'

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

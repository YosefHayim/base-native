// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/app-bar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { appBarPlayground } from '@/docs/playgrounds/navigation/app-bar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AppBarExamples } from '@/examples/navigation/app-bar-examples'
import { AppBarShowcase } from '@/examples/navigation/app-bar-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/app-bar',
    copy.description,
  )
}

export default function AppBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={appBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AppBarShowcase />}
      title={copy.title}
    >
      <AppBarExamples />
    </ComponentPage>
  )
}

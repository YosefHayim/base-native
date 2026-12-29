import copy from '@/copy/app-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { appBarPlayground } from '@/docs/playgrounds/app-bar'
import { AppBarExamples } from '@/pages/app-bar-examples'
import { AppBarShowcase } from '@/pages/app-bar-showcase'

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

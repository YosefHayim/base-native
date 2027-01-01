// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { AppBarExamples } from '@/components/navigation/app-bar/examples'
import { appBarPlayground } from '@/components/navigation/app-bar/playground'
import { AppBarShowcase } from '@/components/navigation/app-bar/showcase'
import copy from '@/components/navigation/app-bar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

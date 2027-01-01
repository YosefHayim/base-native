// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SidebarExamples } from '@/components/navigation/sidebar/examples'
import { sidebarPlayground } from '@/components/navigation/sidebar/playground'
import { SidebarShowcase } from '@/components/navigation/sidebar/showcase'
import copy from '@/components/navigation/sidebar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/sidebar',
    copy.description,
  )
}

export default function SidebarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sidebarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SidebarShowcase />}
      title={copy.title}
    >
      <SidebarExamples />
    </ComponentPage>
  )
}

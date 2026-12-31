// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/sidebar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sidebarPlayground } from '@/docs/playgrounds/navigation/sidebar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SidebarExamples } from '@/examples/navigation/sidebar-examples'
import { SidebarShowcase } from '@/examples/navigation/sidebar-showcase'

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

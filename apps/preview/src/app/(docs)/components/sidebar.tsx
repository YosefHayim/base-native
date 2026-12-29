import copy from '@/copy/sidebar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sidebarPlayground } from '@/docs/playgrounds/sidebar'
import { SidebarExamples } from '@/pages/sidebar-examples'
import { SidebarShowcase } from '@/pages/sidebar-showcase'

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

import copy from '@/copy/dashboard-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dashboardScreenPlayground } from '@/docs/playgrounds/dashboard-screen'
import { describeWords } from '@/docs/screen-words'
import { DashboardScreenExamples } from '@/pages/dashboard-screen-examples'
import { DashboardScreenShowcase } from '@/pages/dashboard-screen-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/dashboard-screen',
    copy.description,
  )
}

export default function DashboardScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dashboardScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('DashboardWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DashboardScreenShowcase />}
      title={copy.title}
    >
      <DashboardScreenExamples />
    </ComponentPage>
  )
}

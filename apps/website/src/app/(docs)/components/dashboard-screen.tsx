import copy from '@/copy/dashboard-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { dashboardScreenPlayground } from '@/docs/playgrounds/screens/dashboard-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DashboardScreenExamples } from '@/examples/screens/dashboard-screen-examples'
import { DashboardScreenShowcase } from '@/examples/screens/dashboard-screen-showcase'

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

import { DashboardScreenExamples } from '@/components/screens/dashboard-screen/examples'
import { dashboardScreenPlayground } from '@/components/screens/dashboard-screen/playground'
import { DashboardScreenShowcase } from '@/components/screens/dashboard-screen/showcase'
import copy from '@/components/screens/dashboard-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

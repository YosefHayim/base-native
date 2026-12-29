import copy from '@/copy/dashboard-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { dashboardScreenPlayground } from '@/docs/playgrounds/dashboard-screen'
import { describeWords } from '@/docs/screen-words'
import { DashboardScreenShowcase } from '@/pages/dashboard-screen-showcase'
import { DashboardScreenPreview } from './dashboard-screen-preview'

export function DashboardScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dashboardScreenPlayground}
      previewPath="/preview/dashboard-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('DashboardWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DashboardScreenShowcase />}
      title={copy.title}
    >
      <DashboardScreenPreview />
    </ComponentPage>
  )
}

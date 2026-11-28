import copy from '@/copy/dashboard-01.json'
import { ComponentPage } from '@/docs/component-page'
import { DashboardPreview } from '@/pages/dashboard-01-preview'

export function DashboardPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/dashboard-01"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <DashboardPreview />
    </ComponentPage>
  )
}

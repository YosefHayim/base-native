import copy from '@/copy/dashboard-02.json'
import { ComponentPage } from '@/docs/component-page'
import { HeaderDashboardsPreview } from '@/pages/dashboard-02-preview'

export function HeaderDashboardsPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/dashboard-02"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <HeaderDashboardsPreview />
    </ComponentPage>
  )
}

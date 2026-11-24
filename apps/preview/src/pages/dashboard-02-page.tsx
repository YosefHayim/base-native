import copy from '@/copy/dashboard-02.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { HeaderDashboardsPreview } from '@/pages/dashboard-02-preview'

export function HeaderDashboardsPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/dashboard-02"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <HeaderDashboardsPreview />
    </ComponentPage>
  )
}

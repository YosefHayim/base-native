import copy from '@/copy/dashboard-01.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { DashboardPreview } from '@/pages/dashboard-01-preview'

export function DashboardPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/dashboard-01"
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
      <DashboardPreview />
    </ComponentPage>
  )
}

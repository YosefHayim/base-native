import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SwitchPreview } from '@/pages/switch-preview'

export function SwitchPage() {
  return (
    <ComponentPage
      description={en.switchDescription}
      previewPath="/preview/switch"
      reference={{
        apiRows: en.switchApi,
        apiTitle: en.referenceApi,
        codeSample: en.switchCodeSample,
        codeTitle: en.referenceCode,
        installCommand: en.switchInstallCommand,
        installTitle: en.referenceInstall,
        manualImport: en.switchManualImport,
        manualLead: en.referenceManual,
      }}
      title={en.switchTitle}
    >
      <SwitchPreview />
    </ComponentPage>
  )
}

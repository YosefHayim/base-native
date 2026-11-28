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
        codeSample: en.switchCodeSample,
        installCommand: en.switchInstallCommand,
        manualImport: en.switchManualImport,
      }}
      title={en.switchTitle}
    >
      <SwitchPreview />
    </ComponentPage>
  )
}

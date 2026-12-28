import { ComponentPage } from '@/docs/component-page'
import { switchPlayground } from '@/docs/playgrounds/switch'
import en from '@/en.json'
import { SwitchPreview } from '@/pages/switch-preview'
import { SwitchShowcase } from '@/pages/switch-showcase'

export function SwitchPage() {
  return (
    <ComponentPage
      description={en.switchDescription}
      playground={switchPlayground}
      previewPath="/preview/switch"
      reference={{
        apiRows: en.switchApi,
        codeSample: en.switchCodeSample,
        installCommand: en.switchInstallCommand,
        manualImport: en.switchManualImport,
      }}
      showcase={<SwitchShowcase />}
      title={en.switchTitle}
    >
      <SwitchPreview />
    </ComponentPage>
  )
}

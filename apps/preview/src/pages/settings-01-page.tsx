import copy from '@/copy/settings-01.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SettingsPreview } from '@/pages/settings-01-preview'

export function SettingsPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/settings-01"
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
      <SettingsPreview />
    </ComponentPage>
  )
}

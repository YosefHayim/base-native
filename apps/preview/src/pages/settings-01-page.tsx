import copy from '@/copy/settings-01.json'
import { ComponentPage } from '@/docs/component-page'
import { SettingsPreview } from '@/pages/settings-01-preview'

export function SettingsPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/settings-01"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SettingsPreview />
    </ComponentPage>
  )
}

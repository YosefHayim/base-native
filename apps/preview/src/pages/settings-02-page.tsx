import copy from '@/copy/settings-02.json'
import { ComponentPage } from '@/docs/component-page'
import { Settings02Preview } from '@/pages/settings-02-preview'

export function Settings02Page() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/settings-02"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <Settings02Preview />
    </ComponentPage>
  )
}

import copy from '@/copy/flag.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { FlagPreview } from '@/pages/flag-preview'

export function FlagPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/flag"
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
      <FlagPreview />
    </ComponentPage>
  )
}

import copy from '@/copy/skeleton.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SkeletonPreview } from '@/pages/skeleton-preview'

export function SkeletonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/skeleton"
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
      <SkeletonPreview />
    </ComponentPage>
  )
}

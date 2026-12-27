import copy from '@/copy/address-search.json'
import { ComponentPage } from '@/docs/component-page'
import { AddressSearchPreview } from '@/pages/address-search-preview'
import { AddressSearchShowcase } from '@/pages/address-search-showcase'

export function AddressSearchPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/address-search"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AddressSearchShowcase />}
      title={copy.title}
    >
      <AddressSearchPreview />
    </ComponentPage>
  )
}

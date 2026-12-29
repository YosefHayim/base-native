import copy from '@/copy/address-book.json'
import { ComponentPage } from '@/docs/component-page'
import { addressBookPlayground } from '@/docs/playgrounds/address-book'
import { AddressBookPreview } from '@/pages/address-book-preview'
import { AddressBookShowcase } from '@/pages/address-book-showcase'

export function AddressBookPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={addressBookPlayground}
      previewPath="/preview/address-book"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AddressBookShowcase />}
      title={copy.title}
    >
      <AddressBookPreview />
    </ComponentPage>
  )
}

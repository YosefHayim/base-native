import copy from '@/copy/address-book.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { addressBookPlayground } from '@/docs/playgrounds/address-book'
import { AddressBookExamples } from '@/pages/address-book-examples'
import { AddressBookShowcase } from '@/pages/address-book-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/address-book',
    copy.description,
  )
}

export default function AddressBookPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={addressBookPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AddressBookShowcase />}
      title={copy.title}
    >
      <AddressBookExamples />
    </ComponentPage>
  )
}

// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/address-book.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { addressBookPlayground } from '@/docs/playgrounds/maps-and-places/address-book'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AddressBookExamples } from '@/examples/maps-and-places/address-book-examples'
import { AddressBookShowcase } from '@/examples/maps-and-places/address-book-showcase'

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

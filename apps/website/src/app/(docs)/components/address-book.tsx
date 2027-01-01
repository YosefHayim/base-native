// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { AddressBookExamples } from '@/components/maps-and-places/address-book/examples'
import { addressBookPlayground } from '@/components/maps-and-places/address-book/playground'
import { AddressBookShowcase } from '@/components/maps-and-places/address-book/showcase'
import copy from '@/components/maps-and-places/address-book/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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

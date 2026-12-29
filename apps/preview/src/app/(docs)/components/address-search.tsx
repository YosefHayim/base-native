import copy from '@/copy/address-search.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { addressSearchPlayground } from '@/docs/playgrounds/address-search'
import { AddressSearchExamples } from '@/pages/address-search-examples'
import { AddressSearchShowcase } from '@/pages/address-search-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/address-search',
    copy.description,
  )
}

export default function AddressSearchPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={addressSearchPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
        installStep: placeCopy.phoneStep,
      }}
      showcase={<AddressSearchShowcase />}
      title={copy.title}
    >
      <AddressSearchExamples />
    </ComponentPage>
  )
}

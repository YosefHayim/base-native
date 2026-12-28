import copy from '@/copy/address-search.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { AddressSearchPage } from '@/pages/address-search-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Address search',
    '/components/address-search',
    copy.description,
  )
}

export default function AddressSearchRoute() {
  return <AddressSearchPage />
}

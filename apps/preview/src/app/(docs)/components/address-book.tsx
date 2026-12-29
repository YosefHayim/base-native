import copy from '@/copy/address-book.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { AddressBookPage } from '@/pages/address-book-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Address book',
    '/components/address-book',
    copy.description,
  )
}

export default function AddressBookRoute() {
  return <AddressBookPage />
}

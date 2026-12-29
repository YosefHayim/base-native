import copy from '@/copy/buy-bar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { BuyBarPage } from '@/pages/buy-bar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Buy bar',
    '/components/buy-bar',
    copy.description,
  )
}

export default function BuyBarRoute() {
  return <BuyBarPage />
}

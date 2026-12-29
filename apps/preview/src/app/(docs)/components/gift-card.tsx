import copy from '@/copy/gift-card.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { GiftCardPage } from '@/pages/gift-card-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Gift card',
    '/components/gift-card',
    copy.description,
  )
}

export default function GiftCardRoute() {
  return <GiftCardPage />
}

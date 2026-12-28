import copy from '@/copy/card-wallet.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CardWalletPage } from '@/pages/card-wallet-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Card wallet',
    '/components/card-wallet',
    copy.description,
  )
}

export default function CardWalletRoute() {
  return <CardWalletPage />
}

import { writeControlMetadata } from '@/docs/page-metadata'
import { StickerPeelPage } from '@/pages/sticker-peel-page'

export function generateMetadata() {
  return writeControlMetadata('Sticker peel', '/components/sticker-peel')
}

export default function StickerPeelRoute() {
  return <StickerPeelPage />
}

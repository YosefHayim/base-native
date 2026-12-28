import copy from '@/copy/sticker-peel.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { StickerPeelPage } from '@/pages/sticker-peel-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Sticker peel',
    '/components/sticker-peel',
    copy.description,
  )
}

export default function StickerPeelRoute() {
  return <StickerPeelPage />
}

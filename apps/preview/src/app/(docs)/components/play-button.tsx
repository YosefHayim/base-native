import copy from '@/copy/play-button.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PlayButtonPage } from '@/pages/play-button-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Play button',
    '/components/play-button',
    copy.description,
  )
}

export default function PlayButtonRoute() {
  return <PlayButtonPage />
}

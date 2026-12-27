import { writeControlMetadata } from '@/docs/page-metadata'
import { PlayButtonPage } from '@/pages/play-button-page'

export function generateMetadata() {
  return writeControlMetadata('Play button', '/components/play-button')
}

export default function PlayButtonRoute() {
  return <PlayButtonPage />
}

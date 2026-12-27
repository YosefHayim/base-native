import { writeControlMetadata } from '@/docs/page-metadata'
import { LyricsPage } from '@/pages/lyrics-page'

export function generateMetadata() {
  return writeControlMetadata('Lyrics', '/components/lyrics')
}

export default function LyricsRoute() {
  return <LyricsPage />
}

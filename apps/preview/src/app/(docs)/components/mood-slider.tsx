import { writeControlMetadata } from '@/docs/page-metadata'
import { MoodSliderPage } from '@/pages/mood-slider-page'

export function generateMetadata() {
  return writeControlMetadata('Mood slider', '/components/mood-slider')
}

export default function MoodSliderRoute() {
  return <MoodSliderPage />
}

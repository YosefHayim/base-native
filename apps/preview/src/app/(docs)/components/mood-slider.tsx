import { writeControlMetadata } from '@/docs/page-metadata'
import { MoodSliderPage } from '@/pages/mood-slider-page'

export function generateMetadata() {
  return writeControlMetadata('Mood slider')
}

export default function MoodSliderRoute() {
  return <MoodSliderPage />
}

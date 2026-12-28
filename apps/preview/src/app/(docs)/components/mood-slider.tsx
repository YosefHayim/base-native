import copy from '@/copy/mood-slider.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MoodSliderPage } from '@/pages/mood-slider-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Mood slider',
    '/components/mood-slider',
    copy.description,
  )
}

export default function MoodSliderRoute() {
  return <MoodSliderPage />
}

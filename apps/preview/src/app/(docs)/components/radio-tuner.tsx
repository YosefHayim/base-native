import copy from '@/copy/radio-tuner.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { RadioTunerPage } from '@/pages/radio-tuner-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Radio tuner',
    '/components/radio-tuner',
    copy.description,
  )
}

export default function RadioTunerRoute() {
  return <RadioTunerPage />
}

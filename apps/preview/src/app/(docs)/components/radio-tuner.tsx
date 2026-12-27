import { writeControlMetadata } from '@/docs/page-metadata'
import { RadioTunerPage } from '@/pages/radio-tuner-page'

export function generateMetadata() {
  return writeControlMetadata('Radio tuner', '/components/radio-tuner')
}

export default function RadioTunerRoute() {
  return <RadioTunerPage />
}

import { writeControlMetadata } from '@/docs/page-metadata'
import { RadioTunerPage } from '@/pages/radio-tuner-page'

export function generateMetadata() {
  return writeControlMetadata('Radio tuner')
}

export default function RadioTunerRoute() {
  return <RadioTunerPage />
}

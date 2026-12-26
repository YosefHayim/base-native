import { writeControlMetadata } from '@/docs/page-metadata'
import { RadioGroupPage } from '@/pages/radio-group-page'

export function generateMetadata() {
  return writeControlMetadata('Radio group')
}

export default function RadioGroupRoute() {
  return <RadioGroupPage />
}

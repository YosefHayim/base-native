import { writeControlMetadata } from '@/docs/page-metadata'
import { ButtonPage } from '@/pages/button-page'

export function generateMetadata() {
  return writeControlMetadata('Button')
}

export default function ButtonRoute() {
  return <ButtonPage />
}

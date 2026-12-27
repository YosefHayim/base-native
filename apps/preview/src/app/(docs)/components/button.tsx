import { writeControlMetadata } from '@/docs/page-metadata'
import { ButtonPage } from '@/pages/button-page'

export function generateMetadata() {
  return writeControlMetadata('Button', '/components/button')
}

export default function ButtonRoute() {
  return <ButtonPage />
}
